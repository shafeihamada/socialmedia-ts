import { z } from "zod";
import { loginSchema, loginWithGoogleSchema } from "../auth.schema";

export type loginDTO = z.infer<ReturnType<typeof loginSchema>>["body"];
export type loginWithGoogleDTO = z.infer<
  ReturnType<typeof loginWithGoogleSchema>
>["body"];

export interface ILoginResponse {
  accessToken: string;
  refreshToken: string;
}
