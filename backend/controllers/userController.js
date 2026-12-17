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