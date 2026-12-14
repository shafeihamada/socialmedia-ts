import { EventEmitter } from "node:events";
import { EmailEventsEnum } from "../enums";
import { sendMail } from "../services/mail.service";
import { emailTemplate } from "../templates/templates";

export const emailEvents = new EventEmitter();

emailEvents.on(EmailEventsEnum.SIGNUP, async ({ receivers, otp }) => {
  try {
    await sendMail({
      receivers,
      subject: "Confirm email",
      html: emailTemplate({
        title: "Confirm email",
        message: "Confirm your email",
        otp,
      }),
    });
  } catch (e) {
    console.error(e);
  }
});

emailEvents.on(EmailEventsEnum.FORGET, async ({ receivers, otp }) => {
  try {
    await sendMail({
      receivers,
      subject: "Reset password",
      html: emailTemplate({
        title: "Reset password",
        message: "Use this OTP to reset your password",
        otp,
      }),
    });
  } catch (e) {
    console.error(e);
  }
});