import { 
    registerUser,
    loginUser,
    getCurrentUser,
    refreshUserTokens,
    logoutUser,
  requestPasswordReset  } from "../services/authService.js";

import { setRefreshTokenCookie,clearRefreshTokenCookie} from "../utils/cookieUtils.js";
import { resetUserPassword } from "../services/authService.js";





export const registerController = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user
      }
    });

  } catch (error) {
    next(error);
  }
};


export const loginController = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    setRefreshTokenCookie(res, result.refreshToken);

    return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            user: result.user,
            accessToken: result.accessToken
            
            
        }
    });

  } catch (error) {
    next(error);
  }
};

export const getMyProfile = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        user: {
          userId: req.user.userId,
          role: req.user.role
        }
      }
    });
  } catch (error) {
    next(error);
  }
};



export const getMeController = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.userId);

    res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: {
        user
      }
    });

  } catch (error) {
    next(error);
  }
};



export const refreshTokenController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing"
      });
    }

    const result = await refreshUserTokens(refreshToken);

    setRefreshTokenCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        accessToken: result.accessToken
      }
    });

  } catch (error) {
    next(error);
  }
};

export const logoutController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    await logoutUser(refreshToken);

    clearRefreshTokenCookie(res);

    res.status(200).json({
      success: true,
      message: "Logout successful"
    });

  } catch (error) {
    next(error);
  }
};


export const forgotPasswordController = async (req, res, next) => {
  try {
    await requestPasswordReset(req.body.email);

    return res.status(200).json({
      success: true,
      message:
        "If an account with that email exists, password reset instructions have been sent."
    });

  } catch (error) {
    next(error);
  }
};

export const resetPasswordController = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    await resetUserPassword(token, newPassword);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login with your new password."
    });

  } catch (error) {
    next(error);
  }
};