import { type RedisClientType } from "redis";
import { client } from "../../database/redis.connection";
import { EmailEventsEnum } from "../enums";

export class CacheService {
  private client: RedisClientType = client as unknown as RedisClientType;

  constructor() {}

  set = async ({
    key,
    value,
    ttl,
  }: {
    key: string;
    value: any;
    ttl?: number;
  }) => {
    if (typeof value !== "string") {
      value = JSON.stringify(value);
    }
    return await this.client.set(key, value, { ...(ttl ? { EX: ttl } : {}) });
  };

  get = async ({ key }: { key: string }) => {
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return await this.client.get(key);
    }
  };

  incrBy = async ({ key, incr = 1 }: { key: string; incr?: number }) => {
    return await this.client.incrBy(key, incr);
  };

  ttl = async ({ key }: { key: string }) => {
    return await this.client.ttl(key);
  };

  expire = async ({ key, ttl }: { key: string; ttl: number }) => {
    return await this.client.expire(key, ttl);
  };

  exists = async ({ key }: { key: string }) => {
    return await this.client.exists(key);
  };

  del = async ({ keys }: { keys: string[] }) => {
    return await this.client.del(keys);
  };

  keys = async ({ prefix }: { prefix: string }) => {
    const res = await this.client.keys(`${prefix}*`);
    return res;
  };

  delByPrefix = async ({ prefix }: { prefix: string }) => {
    const data = await this.keys({ prefix });
    if (data.length === 0) return 0;
    return await this.client.del(data);
  };


userKeyBase = ({ userId }: { userId: string }) => {
    return `user::${userId}`;
  };

  userRevokeKey = ({ userId, jti }: { userId: string; jti: string }) => {
    return `${this.userKeyBase({ userId })}::revoke::${jti}`;
  };

  userOtpKey = ({ userId }: { userId: string }) => {
    return `${this.userKeyBase({ userId })}::otp`;
  };

  userSubjectedOtpKey = ({
    userId,
    subject,
  }: {
    userId: string;
    subject: EmailEventsEnum;
  }) => {
    return `${this.userOtpKey({ userId })}::${subject};`
  };

  userOtpTrailsKey = ({
    userId,
    subject,
  }: {
    userId: string;
    subject: EmailEventsEnum;
  }) => {
    return `${this.userSubjectedOtpKey({ userId, subject })}::trails;`
  };

  userWrongOtpTrailsKey = ({
    userId,
    subject,
  }: {
    userId: string;
    subject: EmailEventsEnum;
  }) => {
    return `${this.userOtpTrailsKey({ userId, subject })}::wrong;`
  };

  userBlockKey = ({
    userId,
    subject,
  }: {
    userId: string;
    subject: EmailEventsEnum;
  }) => {
    return `${this.userSubjectedOtpKey({ userId, subject })}::block;`
  };
}
export const cacheService = new CacheService();