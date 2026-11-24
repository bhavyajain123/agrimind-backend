
import mongoose from "mongoose";

import Farmer from "../farmers/farmer.model.js";
import Farm from "../farms/farm.model.js";
import Crop from "../crops/crop.model.js";
import Activity from "../crop-activities/activity.model.js";
import Expense from "../expenses/expense.model.js";
import CropSale from "../crop-sales/sale.model.js";
import Purchase from "../purchases/purchase.model.js";
import ApiError from "../../utils/ApiError.js";

const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};

const getMonthlyData = async ({
  Model,
  match,
  dateField,
  amountField,
  resultField,
  startDate,
}) => {
  return Model.aggregate([
    {
      $match: {
        ...match,
        [dateField]: { $gte: startDate, $lte: new Date() },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m",
            date: `$${dateField}`,
            timezone: "Asia/Kolkata",
          },
        },
        [resultField]: { $sum: `$${amountField}` },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);
};

export const getAnalyticsDashboard = async (userId) => {
  const farmerId = await getFarmerId(userId);

  // Find farms and crops belonging to this farmer.
  const farms = await Farm.find({
    farmer: farmerId,
    isActive: true,
  }).select("_id");

  const farmIds = farms.map((farm) => farm._id);

  const crops = await Crop.find({
    farm: { $in: farmIds },
    isActive: true,
  }).select("_id");

  const cropIds = crops.map((crop) => crop._id);


  const [
    salesSummary,
    activitySummary,
    expenseSummary,
    purchaseSummary,
    activityBreakdown,
    expenseBreakdown,
  ] = await Promise.all([
    CropSale.aggregate([
      {
        $match: {
          farmer: farmerId,
          isActive: true,
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalSales: { $sum: 1 },
        },
      },
    ]),

    Activity.aggregate([
      {
        $match: {
          crop: { $in: cropIds },
          isActive: true,
        },
      },
      {
        $group: {
          _id: null,
          totalActivityCost: { $sum: "$cost" },
          totalActivities: { $sum: 1 },
        },
      },
    ]),

    Expense.aggregate([
      {
        $match: {
          farmer: farmerId,
          isActive: true,
        },
      },
      {
        $group: {
          _id: null,
          totalOtherExpenses: { $sum: "$amount" },
          totalExpenseRecords: { $sum: 1 },
        },
      },
    ]),

    Purchase.aggregate([
      {
        $match: {
          farmer: farmerId,
          isActive: true,
        },
      },
      {
        $group: {
          _id: null,
          totalPurchaseValue: { $sum: "$totalAmount" },
          totalAmountPaid: { $sum: "$amountPaid" },
          totalOutstanding: { $sum: "$balanceAmount" },
          totalPurchases: { $sum: 1 },
        },
      },
    ]),

    Activity.aggregate([
      {
        $match: {
          crop: { $in: cropIds },
          isActive: true,
        },
      },
      {
        $group: {
          _id: "$activityType",
          totalAmount: { $sum: "$cost" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { totalAmount: -1 },
      },
    ]),

    Expense.aggregate([
      {
        $match: {
          farmer: farmerId,
          isActive: true,
        },
      },
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { totalAmount: -1 },
      },
    ]),
  ]);

  const revenue = salesSummary[0] || {
    totalRevenue: 0,
    totalSales: 0,
  };

  const activities = activitySummary[0] || {
    totalActivityCost: 0,
    totalActivities: 0,
  };

  const expenses = expenseSummary[0] || {
    totalOtherExpenses: 0,
    totalExpenseRecords: 0,
  };

  const purchases = purchaseSummary[0] || {
    totalPurchaseValue: 0,
    totalAmountPaid: 0,
    totalOutstanding: 0,
    totalPurchases: 0,
  };

  const totalRecordedCosts =
    activities.totalActivityCost + expenses.totalOtherExpenses;

  const estimatedOperatingResult =
    revenue.totalRevenue - totalRecordedCosts;


  const now = new Date();
  const startDate = new Date(
    now.getFullYear(),
    now.getMonth() - 5,
    1
  );

  const [monthlySales, monthlyActivities, monthlyExpenses] =
    await Promise.all([
      getMonthlyData({
        Model: CropSale,
        match: { farmer: farmerId, isActive: true },
        dateField: "saleDate",
        amountField: "totalAmount",
        resultField: "revenue",
        startDate,
      }),

      getMonthlyData({
        Model: Activity,
        match: { crop: { $in: cropIds }, isActive: true },
        dateField: "activityDate",
        amountField: "cost",
        resultField: "activityCost",
        startDate,
      }),

      getMonthlyData({
        Model: Expense,
        match: { farmer: farmerId, isActive: true },
        dateField: "expenseDate",
        amountField: "amount",
        resultField: "otherExpenses",
        startDate,
      }),
    ]);

  const monthlyMap = new Map();


  for (let i = 0; i < 6; i++) {
    const monthDate = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + i,
      1
    );

    const key = [
      monthDate.getFullYear(),
      String(monthDate.getMonth() + 1).padStart(2, "0"),
    ].join("-");

    monthlyMap.set(key, {
      month: key,
      revenue: 0,
      activityCost: 0,
      otherExpenses: 0,
    });
  }

  const mergeMonthlyData = (records, field) => {
    for (const record of records) {
      const month = monthlyMap.get(record._id);

      if (month) {
        month[field] = record[field] || 0;
      }
    }
  };

  mergeMonthlyData(monthlySales, "revenue");
  mergeMonthlyData(monthlyActivities, "activityCost");
  mergeMonthlyData(monthlyExpenses, "otherExpenses");

  const monthlyTrend = Array.from(monthlyMap.values()).map((item) => ({
    ...item,
    totalRecordedCosts: item.activityCost + item.otherExpenses,
  }));

  return {
    summary: {
      totalRevenue: revenue.totalRevenue,
      totalSales: revenue.totalSales,

      totalActivityCost: activities.totalActivityCost,
      totalActivities: activities.totalActivities,

      totalOtherExpenses: expenses.totalOtherExpenses,
      totalExpenseRecords: expenses.totalExpenseRecords,

      totalRecordedCosts,
      estimatedOperatingResult,

      totalFarms: farms.length,
      totalCrops: crops.length,
    },

    purchaseSummary: {
      totalPurchases: purchases.totalPurchases,
      totalPurchaseValue: purchases.totalPurchaseValue,
      totalAmountPaid: purchases.totalAmountPaid,
      totalOutstanding: purchases.totalOutstanding,
    },

    expenseBreakdown: {
      activities: activityBreakdown.map((item) => ({
        category: item._id,
        amount: item.totalAmount,
        count: item.count,
      })),

      otherExpenses: expenseBreakdown.map((item) => ({
        category: item._id,
        amount: item.totalAmount,
        count: item.count,
      })),
    },

    monthlyTrend,
  };
};
