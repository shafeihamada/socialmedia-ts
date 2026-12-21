import type { NextFunction, Request, Response } from "express";
import { AuthEnum, TokenTypeEnum } from "../enums";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "../exceptions";
import { UserRepository } from "../repository";
import { myCompare, tokenService, type JWTPayload } from "../security/jwt";
import type { HUser } from "../../database";

const userRepo = new UserRepository();

export const authlogic = async (
  prefix: string,
  token: string,
  tokenType: TokenTypeEnum
): Promise<{ user: HUser; payload?: JWTPayload }> => {
  switch (prefix) {
    case AuthEnum.basic: {
      const data = Buffer.from(token, "base64").toString();
      const [email, password] = data.split(":");
      if (!email || !password) {
        throw new BadRequestException("Invalid basic auth credentials");
      }

      const user = await userRepo.findOne({ filter: { email } });
      if (!user) {
        throw new NotFoundException("user not found");
      }

      const correctPassword = await myCompare({
        plainText: password,
        encrypted: user.password,
      });
      if (!correctPassword) {
        throw new NotFoundException("user not found");
      }

      return { user };
    }

    case AuthEnum.bearer: {
      const payload = (await tokenService.verifyToken({
        token,
        tokenType,
      })) as JWTPayload;

      if (!payload.sub) {
        throw new UnauthorizedException("Invalid token subject");
      }

      const userExists = await userRepo.findById({ id: payload.sub });
      if (!userExists) {
        throw new NotFoundException("user not exists");
      }

      return { user: userExists, payload };
    }

    default:
      throw new BadRequestException("Invalid auth method");
  }
};

export const auth = ({
  tokenType = TokenTypeEnum.access,
}: {
  tokenType?: TokenTypeEnum;
} = {}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req?.headers?.authorization) {
      throw new UnauthorizedException("not allowed");
    }

    const [prefix, token] = req.headers.authorization.split(" ");
    if (!prefix || !token) {
      throw new BadRequestException("token not provided");
    }

    const { user, payload } = await authlogic(prefix, token, tokenType);
    req.user = user;
    if (payload) req.payload = payload;
    next();
  };
};
