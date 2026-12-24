import type { NextFunction, Request, Response } from "express";
import express from "express";
import * as routers from "./module";
import { errorHandler } from "./common";
import { PORT } from "./config/config.service";
import { dbConnect } from "./database/connection";
import "./common/interface";

const app: express.Application = express();

dbConnect().then(() => {
  app.listen(PORT, () => {
    console.info(`server is running on port ${PORT}`);
  });
});

app.use(express.json());

app.use("/auth", routers.authRouter);
app.use("/user", routers.userRouter);

app.get("/", (req: Request, res: Response, next: NextFunction) => {
  res.status(200).json({
    message: "hello",
  });
});

app.use("/auth", routers.authRouter);

app.use(errorHandler);
