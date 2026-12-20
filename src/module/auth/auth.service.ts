import {
  BadRequestException,
  cacheService,
  CacheService,
  ConflictException,
  EmailEventsEnum,
  emailEvents,
  encryption,
  HashEnum,
  myHash,
  NotFoundException,
  TooManyRequests,
  UnauthorizedException,
  UserRepository,
} from "../../common";
import type { signUpDTO } from "./dto/signUp.dto";
import type { confirmEmailDTO } from "./dto/confirmEmail.dto";
import type { HUser } from "../../database";

export class AuthService {
  private userRepo = new UserRepository();
  private cacheService: CacheService = cacheService;

  constructor() {
    this.signup = this.signup.bind(this);
    this.confirmEmail = this.confirmEmail.bind(this);
    this.createAndSendOtp = this.createAndSendOtp.bind(this);
    this.verifyOTP = this.verifyOTP.bind(this);
  }

  createAndSendOtp = async ({
    user,
    subject,
    maxTrails = 5,
    blockedTtl = 900,
  }: {
    user: HUser;
    subject: EmailEventsEnum;
    maxTrails?: number;
    blockedTtl?: number;
  }) => {
    const userId = user._id.toString();

    const blockTtl = await this.cacheService.ttl({
      key: this.cacheService.userBlockKey({ userId, subject }),
    });
    if (blockTtl > 0) {
      throw new UnauthorizedException(
        `You cant request new OTP , please try again after ${Math.ceil(blockTtl / 60)} minutes`
      );
    }

    const otp = Math.trunc(Math.random() * 10000)
      .toString()
      .padStart(4, "5");

    let userTrails = await this.cacheService.get({
      key: this.cacheService.userOtpTrailsKey({ userId, subject }),
    });
    userTrails = Number(userTrails || 0);

    if (userTrails >= maxTrails) {
      await this.cacheService.set({
        key: this.cacheService.userBlockKey({ userId, subject }),
        value: 1,
        ttl: blockedTtl,
      });
      throw new TooManyRequests(
       `Too many requests , try again after ${Math.ceil(blockedTtl / 60)} minutes` 
      );
    }

    await this.cacheService.set({
      key: this.cacheService.userSubjectedOtpKey({ userId, subject }),
      value: otp,
      ttl: 300,
    });

    await this.cacheService.incrBy({
      key: this.cacheService.userOtpTrailsKey({ userId, subject }),
    });

    emailEvents.emit(subject, {
      receivers: { to: user.email },
      otp,
    });
  };

  signup = async (data: signUpDTO) => {
    const exists = await this.userRepo.findOne({
      filter: { email: data.email },
    });
    if (exists) throw new ConflictException("user already exists");

    data.password = await myHash({
      plainText: data.password,
      lib: HashEnum.argon2,
    });
    data.phone = encryption(data.phone);

    const user = await this.userRepo.create({ data });
    await this.createAndSendOtp({ user, subject: EmailEventsEnum.SIGNUP });

    return user;
  };

  verifyOTP = async ({
    userId,
    subject,
    otp,
  }: {
    userId: string;
    subject: EmailEventsEnum;
    otp: string;
  }) => {
    const blockedUntil = await this.cacheService.ttl({
      key: this.cacheService.userBlockKey({ userId, subject }),
    });
    if (blockedUntil > 0) {
      throw new UnauthorizedException(
        `please try again after ${Math.ceil(blockedUntil / 60)} minutes`
      );
    }

    const wrongOTPTrails = Number(
      (await this.cacheService.get({
        key: this.cacheService.userWrongOtpTrailsKey({ userId, subject }),
      })) || 0
    );

    if (wrongOTPTrails >= 5) {
      await this.cacheService.set({
        key: this.cacheService.userBlockKey({ userId, subject }),
        value: 1,
        ttl: 900,
      });
      throw new TooManyRequests("Too many requests try again after 15 minutes");
    }

    const savedOtp = await this.cacheService.get({
      key: this.cacheService.userSubjectedOtpKey({ userId, subject }),
    });

    if (!savedOtp || String(savedOtp) !== String(otp)) {
      await this.cacheService.incrBy({
        key: this.cacheService.userWrongOtpTrailsKey({ userId, subject }),
      });
      throw new BadRequestException("Invalid OTP");
    }
  };

  confirmEmail = async ({ email, otp }: confirmEmailDTO) => {
    const user = await this.userRepo.findOne({ filter: { email } });
    if (!user) {
      throw new NotFoundException("user not found");
    }

    if (user.confirmEmail) {
      throw new BadRequestException("Email already confirmed");
    }

    const userId = user._id.toString();
    const subject = EmailEventsEnum.SIGNUP;

    await this.verifyOTP({ userId, subject, otp });

    user.confirmEmail = new Date();
    await user.save();

    await this.cacheService.delByPrefix({
      prefix: this.cacheService.userSubjectedOtpKey({ userId, subject }),
    });

    return user;
  };
}

login = async ({ email, password }: loginDTO): Promise<ILoginResponse> => {
    const user = await this.userRepo.findOne({
      filter: { email },
      options: { lean: true },
    });

    if (!user) throw new NotFoundException("user not found");

    if (!user.confirmEmail) {
      await this.createAndSendOtp({
        user: user as unknown as HUser,
        subject: EmailEventsEnum.SIGNUP,
      });
      throw new ForbiddenException("user not confirmed , check your email");
    }

    const matchPassword = await myCompare({
      plainText: password,
      encrypted: user.password,
      lib: HashEnum.argon2,
    });
    if (!matchPassword) throw new NotFoundException("user not found");

    const tokens = this.tokenService.createTokens({
      options: {
        subject: user._id.toString(),
        issuer: "social-app",
        audience: [user.role],
      },
    });

    return tokens;
  };

loginWithGmail = async (data: loginWithGoogleDTO) => {
    const ticket = await this.client.verifyIdToken({
      idToken: data.idToken,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) throw new NotFoundException("Invalid Google token");

    const { email, email_verified, picture, name } = payload;
    if (!email_verified) {
      throw new UnauthorizedException("this email is not verified");
    }

    let status = 200;
    let user = await this.userRepo.findOne({ filter: { email: email! } });

    if (!user) {
      user = await this.userRepo.create({
        data: {
          email: email!,
          image: picture,
          userName: name,
          provider: ProviderEnum.google,
          confirmEmail: new Date(),
        },
      });
      status = 201;
    }

    const tokens = this.tokenService.createTokens({
      options: {
        subject: user.id || user._id.toString(),
        issuer: "social-app",
        audience: [user.role],
      },
    });

    return { tokens, status };
  };


export const authService = new AuthService();
