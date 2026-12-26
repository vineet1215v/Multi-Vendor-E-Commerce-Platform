import crypto from "node:crypto";

export const OTP_EXPIRY_MINUTES = 5;
export const OTP_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;

export const generateOtpCode = () => {
  return String(crypto.randomInt(100000, 1000000));
};

export const hashOtp = (otp) => {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
};

export const verifyOtpHash = (candidateOtp, storedHash) => {
  const candidateHash = hashOtp(candidateOtp);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};
