import nodemailer from "nodemailer";
import orderEmitter from "../events/orderEvents.js";
import AppError from "../utils/AppError.js";

orderEmitter.on("orderCreated", (order) => {
  console.log(`Order confirmation queued for order ${order.id}`);
});

let cachedTransporter = null;

const getSmtpConfig = () => {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim().replace(/\s+/g, "");
  const from = process.env.SMTP_FROM?.trim() || (user ? `"Bazaara" <${user}>` : "");

  return { host, port, user, pass, from };
};

const getTransporter = () => {
  const { host, port, user, pass } = getSmtpConfig();

  if (!host || !user || !pass) {
    throw new AppError(
      "Email delivery is not configured. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD in backend/.env.",
      503
    );
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
  }

  return cachedTransporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  // Never hit external SMTP or log secrets during automated tests
  if (process.env.NODE_ENV === "test") {
    return;
  }

  const transporter = getTransporter();
  const { from } = getSmtpConfig();

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html
  });
};

const wrapHtml = (title, bodyHtml) => `
  <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;color:#0f172a;">
    <h2 style="margin:0 0 12px;color:#312e81;font-size:20px;">Bazaara Marketplace</h2>
    <h3 style="margin:0 0 12px;font-size:16px;">${title}</h3>
    ${bodyHtml}
    <p style="margin:24px 0 0;font-size:12px;color:#64748b;">
      If you did not request this email, you can safely ignore it.
    </p>
  </div>
`;

export const sendPasswordResetEmail = async (email, resetLink) => {
  await sendEmail({
    to: email,
    subject: "Reset your Bazaara password",
    text: `Reset your Bazaara password using this link (expires in 15 minutes): ${resetLink}`,
    html: wrapHtml(
      "Password Reset Request",
      `<p style="font-size:14px;line-height:1.6;">Click the button below to reset your password. This link expires in <strong>15 minutes</strong>.</p>
       <p style="margin:20px 0;"><a href="${resetLink}" style="display:inline-block;padding:12px 20px;background:#3730a3;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Reset Password</a></p>`
    )
  });
};

export const sendVerificationEmail = async (email, verificationLink) => {
  await sendEmail({
    to: email,
    subject: "Verify your Bazaara email address",
    text: `Verify your Bazaara account using this link (expires in 24 hours): ${verificationLink}`,
    html: wrapHtml(
      "Verify Your Email Address",
      `<p style="font-size:14px;line-height:1.6;">Welcome to Bazaara! Confirm your email address by clicking below (expires in <strong>24 hours</strong>).</p>
       <p style="margin:20px 0;"><a href="${verificationLink}" style="display:inline-block;padding:12px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Verify Email</a></p>`
    )
  });
};

export const sendOtpEmail = async (email, otp, purpose = "login") => {
  const isVerify = purpose === "email_verification";
  const subject = isVerify
    ? `${otp} is your Bazaara email verification code`
    : `${otp} is your Bazaara login OTP`;
  const heading = isVerify ? "Email Verification Code" : "Your Login OTP Code";

  await sendEmail({
    to: email,
    subject,
    text: `Your Bazaara 6-digit code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
    html: wrapHtml(
      heading,
      `<p style="font-size:14px;line-height:1.6;">Use the single-use code below to ${
        isVerify ? "verify your email address" : "complete your sign-in"
      }. It expires in <strong>5 minutes</strong>.</p>
       <div style="margin:20px 0;padding:16px;text-align:center;font-size:32px;font-weight:700;letter-spacing:8px;background:#eef2ff;color:#312e81;border-radius:10px;">${otp}</div>
       <p style="font-size:12px;color:#dc2626;">Never share this OTP with anyone.</p>`
    )
  });
};
