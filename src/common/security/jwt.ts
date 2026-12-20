import jwt, { type SignOptions } from "jsonwebtoken";
import crypto from "node:crypto";
import { Types } from "mongoose";
import * as configService from "../../config/config.service";
import { RoleEnum, TokenTypeEnum } from "../enums";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "../exceptions";
import { UserRepository } from "../repository";
import { cacheService, CacheService } from "../services";

export type JWTPayload = {
  iss?: string;
  sub?: string;
  aud?: RoleEnum[];
  exp?: number;
  nbf?: number;
  iat: number;
  jti?: string;
};

export class TokenService {
  private cacheService: CacheService = cacheService;
  private userRepo = new UserRepository();

  constructor() {}

  getRoleSecret = (role: RoleEnum) => {
    let secrets = {
      access: configService.JWT_ACCESS_USER_SECRET,
      refresh: configService.JWT_REFRESH_USER_SECRET,
    };

    switch (role) {
      case RoleEnum.admin:
      case RoleEnum.superAdmin:
        secrets = {
          access: configService.JWT_ACCESS_ADMIN_SECRET,
          refresh: configService.JWT_REFRESH_ADMIN_SECRET,
        };
        break;
      case RoleEnum.user:
        secrets = {
          access: configService.JWT_ACCESS_USER_SECRET,
          refresh: configService.JWT_REFRESH_USER_SECRET,
        };
        break;
    }
    return secrets;
  };

  getSecret = ({
    tokenType,
    role,
  }: {
    tokenType: TokenTypeEnum;
    role: RoleEnum;
  }) => {
    const secrets = this.getRoleSecret(role);
    return tokenType === TokenTypeEnum.access
      ? secrets.access
      : secrets.refresh;
  };

  createToken = ({
    payload = {},
    options = {},
    secret,
  }: {
    payload: string | Buffer | object;
    options?: SignOptions;
    secret: string;
  }) => {
    return jwt.sign(payload, secret, options);
  };

  createTokens = ({
    payload = {},
    options = {},
  }: {
    payload?: string | Buffer | object;
    options: SignOptions;
  }) => {
    if (!options.audience || !Array.isArray(options.audience)) {
      throw new BadRequestException("audience must be an array");
    }

    const secrets = this.getRoleSecret(options.audience[0] as RoleEnum);
    const jwtid = crypto.randomBytes(10).toString("hex");

    const accessToken = this.createToken({
      payload,
      options: {
        ...options,
        expiresIn: configService.JWT_ACCESS_EXP,
        jwtid,
      },
      secret: secrets.access,
    });

    const refreshToken = this.createToken({
      payload,
      options: {
        ...options,
        expiresIn: configService.JWT_REFRESH_EXP as SignOptions["expiresIn"],
        jwtid,
      },
      secret: secrets.refresh,
    });

    return { accessToken, refreshToken };
  };

  verifyToken = async ({
    token,
    tokenType = TokenTypeEnum.access,
  }: {
    token: string;
    tokenType?: TokenTypeEnum;
  }) => {
    const decoded = jwt.decode(token) as JWTPayload | null;
    if (!decoded) {
      throw new UnauthorizedException("Invalid token");
    }

    const { aud, sub, jti, iat } = decoded;
    if (!aud || (Array.isArray(aud) && aud.length < 1) || !sub || !jti) {
      throw new BadRequestException("aud or token payload is missing");
    }

    const isRevoked = await this.cacheService.get({
      key: this.cacheService.userRevokeKey({ userId: sub, jti }),
    });
    if (isRevoked) {
      throw new UnauthorizedException("This token is revoked");
    }

    const user = await this.userRepo.findById({
      id: Types.ObjectId.createFromHexString(sub),
      projection: { changeCredentialsAt: 1 },
    });
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const changeCredentialsAt = user.changeCredentialsAt
      ? Math.ceil(new Date(user.changeCredentialsAt).getTime() / 1000)
      : 0;

    if (changeCredentialsAt > iat) {
      throw new UnauthorizedException("This token is revoked");
    }

    return jwt.verify(
      token,
      this.getSecret({ tokenType, role: aud[0] as RoleEnum })
    );
  };
}

export const tokenService = new TokenService();
