
import mongoose from "mongoose";
import Farmer from "../farmers/farmer.model.js";
import Crop from "../crops/crop.model.js";
import Activity from "../crop-activities/activity.model.js";
import CropSale from "../crop-sales/sale.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId });

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }
 return farmer._id;
};


export const getCropProfitability = async (userId, cropId) => {
  const farmerId = await getFarmerId(userId);
  if (!mongoose.Types.ObjectId.isValid(cropId)) {
    throw new ApiError(400, "Invalid crop ID");
  }

  const crop = await Crop.findOne({
    _id: cropId,
    isActive: true,
  }).populate({path: "farm",select: "farmer isActive farmName",
  });

  if (!crop || !crop.farm || !crop.farm.isActive) {
    throw new ApiError(404, "Crop not found");
  }
  if (crop.farm.farmer.toString() !== farmerId.toString()) {
    throw new ApiError(404, "Crop not found");
  }

  const expenseBreakdown = await Activity.aggregate([
    {
      $match: {crop: new mongoose.Types.ObjectId(cropId),isActive: true,},
    },
    {
      $group: {_id: "$activityType",

        totalExpense: {$sum: "$cost",},
        totalActivities: { $sum: 1,},
      },
    },
  ]);

  const totalExpenses = expenseBreakdown.reduce(
    (sum, item) => sum + item.totalExpense,
    0
  );

  const totalActivities = expenseBreakdown.reduce(
    (sum, item) => sum + item.totalActivities,
    0
  );

  const salesSummary = await CropSale.aggregate([
    {
      $match: {farmer: farmerId,crop: new mongoose.Types.ObjectId(cropId),isActive: true,},
    },
    {
      $group: {_id: null,

        totalRevenue: {$sum: "$totalAmount", },

        totalSales: {$sum: 1,},
      },
    },
  ]);

  const revenue = salesSummary[0] || {
    totalRevenue: 0,
    totalSales: 0,
  };

  const totalRevenue = revenue.totalRevenue;
  const netProfit = totalRevenue - totalExpenses;

  const profitMargin =
    totalRevenue > 0
      ? Number(((netProfit / totalRevenue) * 100).toFixed(2))
      : 0;

  return {
    crop: {
      id: crop._id,
      cropName: crop.cropName,
      variety: crop.variety,
      season: crop.season,
      farmName: crop.farm.farmName,
    },

    financialSummary: {totalRevenue,totalExpenses,netProfit,profitMargin,totalSales: revenue.totalSales,totalActivities,},

    expenseBreakdown: expenseBreakdown.map((item) => ({
      category: item._id,
      totalExpense: item.totalExpense,
      totalActivities: item.totalActivities,
    })),

    profitabilityStatus:
      netProfit > 0
        ? "profitable"
        : netProfit < 0
          ? "loss"
          : "break_even",
  };
};
