import { Router, type NextFunction, type Request, type Response } from "express";
import { authService } from "./auth.service";
import { type IResponse, responseFormatter, validation } from "../../common";
import { confirmEmailSchema, signupSchema } from "./auth.schema";
import type { HUser } from "../../database";

export const authRouter = Router();

authRouter.post(
  "/signup",
  validation(signupSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<IResponse<HUser>> => {
      const data = await authService.signup(req.validate.body);
      return {
        message: "user created",
        data,
        status: 201,
      };
    }
  )
);

authRouter.post(
  "/confirm-email",
  validation(confirmEmailSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<IResponse<HUser>> => {
      const data = await authService.confirmEmail(req.validate.body);
      return {
        message: "email confirmed",
        data,
        status: 200,
      };
    }
  )
);

authRouter.post(
  "/login",
  validation(loginSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<IResponse<ILoginResponse>> => {
      const data: ILoginResponse = await authService.login(req.validate.body);
      return {
        message: "user logged in",
        data,
        status: 200,
      };
    }
  )
);

authRouter.post(
  "/login-with-google",
  validation(loginWithGoogleSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<IResponse<ILoginResponse>> => {
      const { tokens, status } = await authService.loginWithGmail(
        req.validate.body
      );
      return {
        message: "user logged in with google",
        data: tokens,
        status,
      };
    }
  )
);
