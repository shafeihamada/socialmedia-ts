import { createClient } from "redis";
import { REDIS_URI } from "../config/config.service";

export const client = createClient({
  url: REDIS_URI,
  RESP:2,
});

client.on("error", function (err) {
  throw err;
});