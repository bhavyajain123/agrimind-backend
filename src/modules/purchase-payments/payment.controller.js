
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {createPurchasePayment,getPurchasePayments,} from "./payment.service.js";
import {createPaymentSchema,purchasePaymentParamsSchema,} from "./payment.validation.js";

export const createPurchasePaymentController = asyncHandler(
  async (req, res) => {

    const validation = createPaymentSchema.safeParse({
      ...req.body,
      purchaseId: req.params.purchaseId,
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment details",
        errors: validation.error.flatten(),
      });
    }

    const result = await createPurchasePayment(req.user.id, validation.data);

    return res.status(201).json(
      new ApiResponse(201, result,"Purchase installment recorded successfully" )
    );
  }
);


export const getPurchasePaymentsController = asyncHandler(
  async (req, res) => {

    const validation = purchasePaymentParamsSchema.safeParse(
      req.params
    );

    if (!validation.success) {
      return res.status(400).json({success: false,message: "Invalid purchase ID",errors: validation.error.flatten(),});
    }

    const payments = await getPurchasePayments( req.user.id,validation.data.purchaseId );

    return res.status(200).json(
      new ApiResponse(200,payments,"Purchase payment history fetched successfully")
    );
  }
);
