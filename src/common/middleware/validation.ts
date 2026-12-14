import type { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { LangEnum } from "../enums";

type SchemaFactory = (lang: LangEnum) => ZodType;

export const validation = (schema: SchemaFactory) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const lang =
      (req.headers["accept-language"] as LangEnum) || LangEnum.ar;

    const { success, error, data } = schema(lang).safeParse({
      params: req.params,
      body: req.body,
      query: req.query,
      headers: req.headers,
      file: req.file,
      files: req.files,
    });

    if (!success) {
      throw error;
    }

    (req as any).validate = data;
    next();
  };
};