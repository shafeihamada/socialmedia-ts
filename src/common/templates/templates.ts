export const emailTemplate = ({
  title,
  message,
  otp,
  expiresIn = "10 minutes",
}: {
  title: string;
  message: string;
  otp: string;
  expiresIn?: string;
}) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0; padding:0; background-color:#f5f6fa; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
  <div style="width:100%; padding:40px 16px; box-sizing:border-box;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 18px rgba(0,0,0,0.08);">
      <div style="padding:30px; text-align:center; background:#111827; color:#ffffff;">
        <h1 style="margin:0; font-size:24px;">Social Media</h1>
      </div>
      <div style="padding:32px 24px; text-align:center;">
        <h2 style="margin-top:0; color:#111827;">${title}</h2>
        <p style="font-size:16px; color:#4b5563;">${message}</p>
        <div style="margin:24px auto; padding:16px 32px; background:#f3f4f6; border-radius:8px; display:inline-block; font-size:28px; font-weight:bold; letter-spacing:6px; color:#111827;">
          ${otp}
        </div>
        <p style="font-size:14px; color:#6b7280;">This code will expire in ${expiresIn}.</p>
      </div>
    </div>
  </div>
</body>
</html>`;
};