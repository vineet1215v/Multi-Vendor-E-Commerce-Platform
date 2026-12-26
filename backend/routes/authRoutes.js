import express from "express";

import validate from "../middlewares/validate.js";

import {
  registerController,
  loginController,
  getMeController,
  refreshTokenController,
  logoutController,
  forgotPasswordController,
  resetPasswordController,
  verifyEmailController,
  requestOtpController,
  verifyOtpController,
  resendVerificationController
} from "../controllers/authController.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  requestOtpSchema,
  verifyOtpSchema,
  resendVerificationSchema
} from "../validators/authValidator.js";


import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  validate(registerSchema),
  registerController
);


router.post(
    "/login",
    validate(loginSchema),
    loginController
);

router.get(
  "/me", 
  authMiddleware,
  getMeController
);

router.post(
  "/refresh",
  refreshTokenController
);

router.post(
  "/logout",
  logoutController
);

router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  forgotPasswordController
);

router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  resetPasswordController
);

router.post(
  "/verify-email",
  validate(verifyEmailSchema),
  verifyEmailController
);

router.post(
  "/resend-verification",
  validate(resendVerificationSchema),
  resendVerificationController
);

router.post(
  "/otp/request",
  validate(requestOtpSchema),
  requestOtpController
);

router.post(
  "/otp/verify",
  validate(verifyOtpSchema),
  verifyOtpController
);

export default router;