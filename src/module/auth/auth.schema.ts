import { z } from "zod";
import { GenderEnum, LangEnum } from "../../common";
import { GF as gf } from "../../common";
import getErrorMessage from "../../common/utils/getErrorMessage";

export const loginSchema = (lang: LangEnum) =>
  z.object({
    body: z.strictObject({
      email: z.email({ error: getErrorMessage("invalidEmail", lang) }),
      password: gf.password(lang),
    }),
  });

export const signupSchema = (lang: LangEnum) =>
  z
    .object({
      body: loginSchema(lang).shape.body.safeExtend({
        userName: z
          .string({ error: "not a string" })
          .min(5, { error: "minimum is 5" }),
        confirmPassword: z.string(),
        phone: z.e164({ pattern: /^01[0-25]\d{8}$/ }),
        gender: z.enum(GenderEnum),
      }),
    })
    .superRefine(({ body }, ctx) => {
      if (body.password !== body.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          message:
            lang === LangEnum.ar
              ? "كلمة المرور وتأكيد كلمة المرور غير متطابقين"
              : "password and confirmPassword do not match",
          path: ["body", "confirmPassword"],
        });
      }
    });

    export const confirmEmailSchema = (lang: LangEnum) =>
  z.object({
    body: z.strictObject({
      email: z.email({ error: getErrorMessage("invalidEmail", lang) }),
      otp: z.string().length(4),
    }),
  });

export const loginWithGoogleSchema = (lang: LangEnum) =>
  z.object({
    body: z.strictObject({
      idToken: z.string(),
    }),
  });
