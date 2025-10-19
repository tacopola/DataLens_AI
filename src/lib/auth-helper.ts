export function isOtpVerified(session: unknown): boolean {
  const sessionWithOtp = session as { otpVerified?: boolean };
  return sessionWithOtp.otpVerified ?? false;
}
