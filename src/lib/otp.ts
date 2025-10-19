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
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #0A0A0A;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #0A0A0A;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #1A1A1A; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);">
              <h1 style="margin: 0; color: #FFFFFF; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                Verify Your Email
              </h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0 0 20px; color: #A0A0A0; font-size: 16px; line-height: 1.6;">
                Use the following code to complete your verification. This code will expire in <strong style="color: #FFFFFF;">5 minutes</strong>.
              </p>
            </td>
          </tr>
          
          <!-- OTP Code Box -->
          <tr>
            <td style="padding: 0 40px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td align="center">
                    <div style="display: inline-block; background: linear-gradient(135deg, #2A2A2A 0%, #1A1A1A 100%); border: 2px solid #3A3A3A; border-radius: 12px; padding: 24px 48px;">
                      <p style="margin: 0 0 8px; color: #808080; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">
                        Your Verification Code
                      </p>
                      <p style="margin: 0; color: #FFFFFF; font-size: 36px; font-weight: 700; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                        ${code}
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Warning -->
          <tr>
            <td style="padding: 0 40px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #2A1A1A; border-left: 4px solid #DC2626; border-radius: 8px;">
                <tr>
                  <td style="padding: 16px 20px;">
                    <p style="margin: 0; color: #FCA5A5; font-size: 14px; line-height: 1.5;">
                      <strong style="color: #EF4444;">⚠️ Security Notice:</strong> If you didn't request this code, please ignore this email or contact support if you're concerned about your account security.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 20px 40px 40px; text-align: center; border-top: 1px solid #2A2A2A;">
              <p style="margin: 0; color: #606060; font-size: 13px; line-height: 1.6;">
                This code was sent to you as part of our security verification process.
              </p>
              <p style="margin: 8px 0 0; color: #404040; font-size: 12px;">
                © ${new Date().getFullYear()} Your Company Name. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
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
