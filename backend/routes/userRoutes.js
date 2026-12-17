import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";

import {
  getMyProfile
} from "../controllers/userController.js";

const router = express.Router();

// All routes below this line require authentication
router.use(authMiddleware);

router.get("/profile", getMyProfile);

export default router;