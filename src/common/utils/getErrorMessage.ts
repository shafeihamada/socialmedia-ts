import { LangEnum } from "../enums/index.js";

const messages = {
  shortPassword: {
    ar: "كلمة السر قصيرة جدا",
    en: "password is too short",
  },
  invalidEmail: {
    ar: "ايميل غير صالح",
    en: "Invalid Email",
  },
} as const;

export const keys = {
  shortPassword: "shortPassword",
  invalidEmail: "invalidEmail",
} as const;

export type MessageKey = keyof typeof messages;

export default (key: MessageKey, lang: LangEnum = LangEnum.ar): string => {
  const langString = lang === LangEnum.ar ? "ar" : "en";
  return messages[key][langString];
};