import { hash, compare, genSalt } from "bcrypt";
import argon2 from "argon2";
import { HashEnum } from "../enums";
import { SALT } from "../../config/config.service";

export const myHash = async ({
  plainText,
  minor = "b",
  lib = HashEnum.argon2,
}: {
  plainText: string;
  minor?: "a" | "b";
  lib?: HashEnum;
}): Promise<string> => {
  switch (lib) {
    case HashEnum.bcrypt:
      const salt = await genSalt(SALT, minor);
      return await hash(plainText, salt);

    case HashEnum.argon2:
      return await argon2.hash(plainText);
  }
};

export const myCompare = async ({
  plainText,
  encrypted,
  lib = HashEnum.argon2,
}: {
  plainText: string;
  encrypted: string;
  lib?: HashEnum;
}): Promise<boolean> => {
  switch (lib) {
    case HashEnum.bcrypt:
      return await compare(plainText, encrypted);

    case HashEnum.argon2:
      return await argon2.verify(encrypted, plainText);
  }
};