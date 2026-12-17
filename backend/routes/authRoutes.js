import express from "express";

import validate from "../middlewares/validate.js";

import {
  registerController,
  loginController,
  getMeController
} from "../controllers/authController.js";

import {
  registerSchema,
  loginSchema
} from "../validators/authValidator.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import { refreshTokenController } from "../controllers/authController.js";
import { logoutController } from "../controllers/authController.js";
import { forgotPasswordController } from "../controllers/authController.js";
import { forgotPasswordSchema } from "../validators/authValidator.js";
import { resetPasswordController } from "../controllers/authController.js";
import { resetPasswordSchema } from "../validators/authValidator.js";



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

export default router;