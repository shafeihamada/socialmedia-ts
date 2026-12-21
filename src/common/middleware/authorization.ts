import type { NextFunction, Request, Response } from "express";
import { RoleEnum } from "../enums";
import { UnauthorizedException } from "../exceptions";

export const authorization = (acceptedRoles: RoleEnum[] = []) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role) {
      throw new UnauthorizedException("User role not found");
    }

    if (role === RoleEnum.admin || role === RoleEnum.superAdmin) {
      return next();
    }

    if (!acceptedRoles.includes(role)) {
      throw new UnauthorizedException("You are not authorized to access this resource");
    }

    next();
  };
};
