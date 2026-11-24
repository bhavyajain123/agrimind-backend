
import mongoose from "mongoose";

import Purchase from "./purchase.model.js";
import Supplier from "../suppliers/supplier.model.js";
import Inventory from "../inventory/inventory.model.js";
import InventoryTransaction from "../inventory-transactions/transaction.model.js";
import Farmer from "../farmers/farmer.model.js";
import PurchasePayment from "../purchase-payments/payment.model.js";

import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId });

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};


export const createPurchase = async (userId, data) => {
  const farmerId = await getFarmerId(userId);

  const session = await mongoose.startSession();

  let purchase;

  try {
    await session.withTransaction(async () => {

      const supplier = await Supplier.findOne({
        _id: data.supplier,
        farmer: farmerId,
        isActive: true,
      }).session(session);

      if (!supplier) {
        throw new ApiError(404, "Supplier not found");
      }

      const purchaseItems = [];
      const stockTransactions = [];

      let totalAmount = 0;


      for (const item of data.items) {
        const inventory = await Inventory.findOne({
          _id: item.inventory,
          farmer: farmerId,
          isActive: true,
        }).session(session);

        if (!inventory) {
          throw new ApiError(
            404,
            "Inventory item not found or does not belong to you"
          );
        }

        if (!inventory.unit) {
          throw new ApiError(400, "Inventory unit is missing");
        }

        const previousStock = inventory.currentStock;
        const newStock = previousStock + item.quantity;

        const itemTotal = item.quantity * item.unitPrice;

        totalAmount += itemTotal;


        const updatedInventory = await Inventory.findOneAndUpdate(
          {
            _id: inventory._id,
            farmer: farmerId,
            isActive: true,
            currentStock: previousStock,
          },
          {
            $set: {
              currentStock: newStock,
              unitPurchasePrice: item.unitPrice,
            },
          },
          {
            new: true,
            runValidators: true,
            session,
          }
        );

        if (!updatedInventory) {
          throw new ApiError(
            409,
            "Inventory stock changed during purchase. Please retry."
          );
        }

        purchaseItems.push({
          inventory: inventory._id,
          itemName: inventory.itemName,
          quantity: {
            value: item.quantity,
            unit: inventory.unit,
          },
          unitPrice: item.unitPrice,
          totalAmount: itemTotal,
        });

        stockTransactions.push({
          farmer: farmerId,
          inventory: inventory._id,
          transactionType: "stock_in",
          quantity: {
            value: item.quantity,
            unit: inventory.unit,
          },
          previousStock,
          newStock,
          unitPrice: item.unitPrice,
          totalAmount: itemTotal,
          purpose: "Purchase",
          notes: `Purchase from ${supplier.supplierName}`,
          transactionDate: data.purchaseDate
            ? new Date(data.purchaseDate)
            : new Date(),
        });
      }



const amountPaid = data.amountPaid ?? 0;

const balanceAmount = totalAmount - amountPaid;

let paymentStatus = "pending";

if (amountPaid > 0 && balanceAmount > 0) {
  paymentStatus = "partial";
} else if (amountPaid > 0 && balanceAmount === 0) {
  paymentStatus = "paid";
}

const createdPurchases = await Purchase.create(
  [
    {
      farmer: farmerId,
      supplier: supplier._id,
      invoiceNumber: data.invoiceNumber || "",
      items: purchaseItems,
      totalAmount,
      amountPaid,
      balanceAmount,
      paymentStatus,
      paymentMethod: data.paymentMethod || "cash",
      purchaseDate: data.purchaseDate
        ? new Date(data.purchaseDate)
        : new Date(),
      notes: data.notes || "",
    },
  ],
  { session }
);


      purchase = createdPurchases[0];
       if (amountPaid > 0) {
        const initialPayment = new PurchasePayment({
          farmer: farmerId,
          purchase: purchase._id,
          amount: amountPaid,
          paymentMethod: data.paymentMethod || "cash",
          paymentDate: data.purchaseDate
            ? new Date(data.purchaseDate)
            : new Date(),
          referenceNumber: "",
          notes: "Initial advance payment recorded during purchase creation",
        });

        await initialPayment.save({ session });
      }


      await InventoryTransaction.insertMany(
        stockTransactions,
        { session }
      );
    });

    return await Purchase.findById(purchase._id)
      .populate("supplier", "supplierName companyName phone")
      .populate("items.inventory", "itemName category unit currentStock");

  } finally {
    await session.endSession();
  }
};

export const getAllPurchases = async (userId) => {
  const farmerId = await getFarmerId(userId);

  return Purchase.find({
    farmer: farmerId,
    isActive: true,
  })
    .populate("supplier", "supplierName companyName phone")
    .sort({ purchaseDate: -1 });
};

export const getPurchaseById = async (userId, purchaseId) => {
  const farmerId = await getFarmerId(userId);

  const purchase = await Purchase.findOne({
    _id: purchaseId,
    farmer: farmerId,
    isActive: true,
  })
    .populate("supplier", "supplierName companyName phone")
    .populate("items.inventory", "itemName category unit currentStock");

  if (!purchase) {
    throw new ApiError(404, "Purchase not found");
  }

  return purchase;
};

export const deletePurchase = async (userId, purchaseId) => {
  const farmerId = await getFarmerId(userId);

  const purchase = await Purchase.findOneAndUpdate(
    {
      _id: purchaseId,
      farmer: farmerId,
      isActive: true,
    },
    {
      $set: { isActive: false },
    },
    {
      new: true,
    }
  );

  if (!purchase) {
    throw new ApiError(404, "Purchase not found");
  }

  return purchase;
};


export const getSupplierPurchaseHistory = async (
  userId,
  supplierId
) => {
  const farmerId = await getFarmerId(userId);


  const supplier = await Supplier.findOne({
    _id: supplierId,
    farmer: farmerId,
    isActive: true,
  });

  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }


  const purchases = await Purchase.find({
    farmer: farmerId,
    supplier: supplierId,
    isActive: true,
  })
    .populate("supplier", "supplierName companyName phone")
    .sort({ purchaseDate: -1 });

  const totalPurchases = purchases.length;

  const totalAmount = purchases.reduce(
    (sum, purchase) => sum + purchase.totalAmount,
    0
  );

  return {
    supplier,
    totalPurchases,
    totalAmount,
    purchases,
  };
};

export const getPurchasePaymentSummary = async (userId) => {
  const farmerId = await getFarmerId(userId);

  const summary = await Purchase.aggregate([
    {
      $match: {
        farmer: farmerId,
        isActive: true,
      },
    },
    {
      $group: {
        _id: null,

        totalPurchases: {
          $sum: 1,
        },

        totalPurchaseAmount: {
          $sum: "$totalAmount",
        },

        totalAmountPaid: {
          $sum: "$amountPaid",
        },

        totalOutstanding: {
          $sum: "$balanceAmount",
        },

        paidPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "paid"] },
              1,
              0,
            ],
          },
        },

        pendingPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "pending"] },
              1,
              0,
            ],
          },
        },

        partialPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "partial"] },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalPurchases: 1,
        totalPurchaseAmount: 1,
        totalAmountPaid: 1,
        totalOutstanding: 1,
        paidPurchases: 1,
        pendingPurchases: 1,
        partialPurchases: 1,
      },
    },
  ]);

  return summary[0] || {
    totalPurchases: 0,
    totalPurchaseAmount: 0,
    totalAmountPaid: 0,
    totalOutstanding: 0,
    paidPurchases: 0,
    pendingPurchases: 0,
    partialPurchases: 0,
  };
};

export const getSupplierFinancialSummary = async (userId) => {
  const farmerId = await getFarmerId(userId);

  const summary = await Purchase.aggregate([
    {
      $match: {
        farmer: farmerId,
        isActive: true,
      },
    },

    {
      $lookup: {
        from: Supplier.collection.name,
        localField: "supplier",
        foreignField: "_id",
        as: "supplierDetails",
      },
    },

    {
      $unwind: "$supplierDetails",
    },

    {
      $group: {
        _id: "$supplier",

        supplierName: {
          $first: "$supplierDetails.supplierName",
        },

        companyName: {
          $first: "$supplierDetails.companyName",
        },

        phone: {
          $first: "$supplierDetails.phone",
        },

        totalPurchases: {
          $sum: 1,
        },

        totalPurchaseAmount: {
          $sum: "$totalAmount",
        },

        totalAmountPaid: {
          $sum: "$amountPaid",
        },

        totalOutstanding: {
          $sum: "$balanceAmount",
        },

        paidPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "paid"] },
              1,
              0,
            ],
          },
        },

        partialPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "partial"] },
              1,
              0,
            ],
          },
        },

        pendingPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "pending"] },
              1,
              0,
            ],
          },
        },
      },
    },

    {
      $sort: {
        totalOutstanding: -1,
      },
    },

    {
      $project: {
        _id: 0,
        supplierId: "$_id",
        supplierName: 1,
        companyName: 1,
        phone: 1,
        totalPurchases: 1,
        totalPurchaseAmount: 1,
        totalAmountPaid: 1,
        totalOutstanding: 1,
        paidPurchases: 1,
        partialPurchases: 1,
        pendingPurchases: 1,
      },
    },
  ]);

  return summary;
};

export const getMonthlyPurchaseAnalytics = async (userId) => {
  const farmerId = await getFarmerId(userId);

  const analytics = await Purchase.aggregate([
    {
      $match: {
        farmer: farmerId,
        isActive: true,
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m",
            date: "$purchaseDate",
            timezone: "Asia/Kolkata",
          },
        },

        totalPurchases: {
          $sum: 1,
        },

        totalPurchaseAmount: {
          $sum: "$totalAmount",
        },

        totalAmountPaid: {
          $sum: "$amountPaid",
        },

        totalOutstanding: {
          $sum: "$balanceAmount",
        },

        paidPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "paid"] },
              1,
              0,
            ],
          },
        },

        partialPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "partial"] },
              1,
              0,
            ],
          },
        },

        pendingPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "pending"] },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $sort: {
        _id: 1,
      },
    },
    {
      $project: {
        _id: 0,
        month: "$_id",
        totalPurchases: 1,
        totalPurchaseAmount: 1,
        totalAmountPaid: 1,
        totalOutstanding: 1,
        paidPurchases: 1,
        partialPurchases: 1,
        pendingPurchases: 1,
      },
    },
  ]);

  return analytics;
};

export const getPurchaseDateRangeReport = async (
  userId,
  startDate,
  endDate
) => {
  const farmerId = await getFarmerId(userId);


  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T23:59:59.999Z`);

  const report = await Purchase.aggregate([
    {
      $match: {farmer: farmerId,isActive: true,purchaseDate: {$gte: start, $lte: end,
        },
      },
    },
    {
      $group: {_id: null,

        totalPurchases: {
          $sum: 1,
        },

        totalPurchaseAmount: {
          $sum: "$totalAmount",
        },

        totalAmountPaid: {
          $sum: "$amountPaid",
        },

        totalOutstanding: {
          $sum: "$balanceAmount",
        },

        paidPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "paid"] },
              1,
              0,
            ],
          },
        },

        partialPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "partial"] },
              1,
              0,
            ],
          },
        },

        pendingPurchases: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "pending"] },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalPurchases: 1,
        totalPurchaseAmount: 1,
        totalAmountPaid: 1,
        totalOutstanding: 1,
        paidPurchases: 1,
        partialPurchases: 1,
        pendingPurchases: 1,
      },
    },
  ]);

  return report[0] || {
    totalPurchases: 0,
    totalPurchaseAmount: 0,
    totalAmountPaid: 0,
    totalOutstanding: 0,
    paidPurchases: 0,
    partialPurchases: 0,
    pendingPurchases: 0,
  };
};
