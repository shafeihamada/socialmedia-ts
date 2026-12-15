import "express";

declare module "express" {
  interface Request {
    validate?: any;
    file?: any;
    files?: any;
  }
}

export {};