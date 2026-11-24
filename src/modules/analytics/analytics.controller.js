
import { getAnalyticsDashboard } from "./analytics.service.js";
import ApiError from "../../utils/ApiError.js";

export const getAnalyticsDashboardController = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      throw new ApiError(401, "User authentication required");
    }

    const dashboard = await getAnalyticsDashboard(userId);

    return res.status(200).json({
      success: true,
      message: "Analytics dashboard fetched successfully",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};
