import mongoose from "mongoose";
import { DB_URI } from "../config/config.service";
import { client } from "./redis.connection";

export const dbConnect = async () => {
  try {
    await mongoose.connect(DB_URI);
    await mongoose.syncIndexes();
    console.info("DB connected");
    await client.connect();
    console.info("redis connected");
  } catch (e: any) {
    console.log(e.message);
    process.exit(1);
  }
};