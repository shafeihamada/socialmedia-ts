import "express";
import type { HUser } from "../../database";
import type { JWTPayload } from "../security/jwt";

export type IFile = Express.Multer.File;

declare module "express" {
  interface Request {
    validate?: any;
    file?: IFile;
    files?: IFile[] | { [fieldname: string]: IFile[] };
    user?: HUser;
    payload?: JWTPayload;
  }
}

export {};
