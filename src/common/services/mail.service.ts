import { createTransport } from "nodemailer";
import { EMAIL_PASS, EMAIL_USER } from "../../config/config.service";

export const transporter = createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

export const sendMail = async ({
  receivers,
  subject,
  html,
}: {
  receivers: {
    to: string | string[];
    cc?: string[];
    bcc?: string[];
  };
  subject: string;
  html: string;
}) => {
  try {
    const info = await transporter.sendMail({
      from: `"social" <${EMAIL_USER}>`,
      ...receivers,
      subject,
      html,
    });
    return info;
  } catch (error) {
    console.error("Failed to send email:", error);
  }
};