import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";

export async function createAndSendOtp(email: string) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // Expires in 5 minutes

  await prisma.otp.upsert({
    where: { email },
    update: { code, expiresAt },
    create: { email, code, expiresAt },
  });

  await resend.emails.send({
    from: "no-reply@mail.johnmarkalvis.site",
    to: email,
    subject: "Your OTP Code",

    html: `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Verify Your Email - LenslyAI</title>
  </head>
  <body
    style="margin:0; padding:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; background-color:#f9f9f9; color:#111;"
  >
    <!-- Banner -->
    <table
      width="100%"
      role="presentation"
      style="border-collapse:collapse; background-color:#111; color:#fff;"
    >
      <tr>
        <td align="center" style="padding:24px 0;">
          <h1 style="margin:0; font-size:20px; letter-spacing:0.5px;">LenslyAI</h1>
        </td>
      </tr>
    </table>

    <!-- Content -->
    <table
      width="100%"
      role="presentation"
      style="max-width:600px; margin:40px auto; background-color:#fff; border-radius:8px; padding:40px;"
    >
      <tr>
        <td>
          <h2 style="margin-top:0; font-size:22px; color:#111;">
            Verify your email
          </h2>

          <p style="font-size:15px; line-height:1.6; color:#444;">
            Thanks for signing up with <strong>LenslyAI</strong>!  
            To complete your registration and start using your account, please
            verify your email address using the code below.
          </p>

          <p style="font-size:15px; line-height:1.6; color:#444;">
            Enter this code on the verification screen in the app or website.  
            It’s valid for <strong>5 minutes</strong>, so be sure to use it soon.
          </p>

          <p
            style="font-family:'Courier New',monospace; font-size:32px; font-weight:700; letter-spacing:6px; text-align:center; margin:32px 0; color:#111;"
          >
            ${code}
          </p>

          <p style="font-size:15px; line-height:1.6; color:#444;">
            If the code expires, you can always request a new one from the
            login or sign-up screen. Once verified, you’ll be ready to explore
            everything LenslyAI has to offer.
          </p>

          <p
            style="font-size:14px; color:#666; border-left:3px solid #e53e3e; padding-left:12px; margin-top:24px;"
          >
            <strong>Security notice:</strong> If you didn’t request this code,
            please ignore this email. Your account will remain secure.
          </p>

          <p
            style="font-size:13px; color:#999; margin-top:32px; text-align:center;"
          >
            This message was sent by LenslyAI to verify your identity.
            <br />
            © ${new Date().getFullYear()} LenslyAI. All rights reserved.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  });

  return code;
}

export async function verifyOtp(email: string, code: string) {
  const record = await prisma.otp.findUnique({ where: { email } });

  if (!record || record.code !== code || record.expiresAt < new Date())
    return false;

  await prisma.otp.delete({ where: { email } });
  await prisma.user.update({
    where: { email },
    data: { otpVerified: true },
  });

  return true;
}
