
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import corsMiddleware from "./config/cors.js";
import env from "./config/environment.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import farmerRoutes from "./modules/farmers/farmer.routes.js";
import farmRoutes from "./modules/farms/farm.routes.js";
import cropRoutes from "./modules/crops/crop.routes.js";
import activityRoutes from "./modules/crop-activities/activity.routes.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import inventoryTransactionRoutes from "./modules/inventory-transactions/transaction.routes.js";
import supplierRoutes from "./modules/suppliers/supplier.routes.js";
import purchaseRoutes from "./modules/purchases/purchase.routes.js";
import purchasePaymentRoutes from "./modules/purchase-payments/payment.routes.js";
import cropSaleRoutes from "./modules/crop-sales/sale.routes.js";
import cropProfitabilityRoutes from "./modules/crop-profitability/profitability.routes.js";
import cropRecommendationRoutes from "./modules/crop-recommendations/crop-recommendation.routes.js";
import cropAdvisoryRoutes from "./modules/crop-advisories/advisory.routes.js";
import weatherRoutes from "./modules/weather/weather.routes.js";
import diseaseDetectionRoutes from "./modules/disease-detection/disease-detection.routes.js";
import diseaseInformationRoutes from "./modules/disease-information/disease-information.routes.js";
import farmBudgetRoutes from "./modules/farm-budgets/budget.routes.js";
import expenseRoutes from "./modules/expenses/expense.routes.js";
import fertilizerRecommendationRoutes from "./modules/fertilizer-recommendations/fertilizer-recommendation.routes.js";
import chatbotRoutes from "./modules/chatbot/chatbot.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";

const app = express();


app.use(helmet());


app.use(corsMiddleware);


app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));


app.use(cookieParser());
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/farmers", farmerRoutes);
app.use("/api/v1/farms", farmRoutes);
app.use("/api/v1/farms/:farmId/crops", cropRoutes);
app.use("/api/v1/crops/:cropId/activities", activityRoutes);
app.use("/api/v1/inventory", inventoryRoutes);
app.use("/api/v1/inventory-transactions",inventoryTransactionRoutes);
app.use("/api/v1/suppliers", supplierRoutes);
app.use("/api/v1/purchases", purchaseRoutes);
app.use("/api/v1/purchase-payments", purchasePaymentRoutes);
app.use("/api/v1/crop-sales", cropSaleRoutes);
app.use("/api/v1/crop-profitability", cropProfitabilityRoutes);
app.use("/api/v1/crop-recommendations",cropRecommendationRoutes);
app.use("/api/v1/crop-advisories", cropAdvisoryRoutes);
app.use("/api/v1/weather", weatherRoutes);
app.use("/api/v1/disease-detection", diseaseDetectionRoutes);
app.use("/api/v1/disease-information", diseaseInformationRoutes);
app.use("/api/v1/farm-budgets", farmBudgetRoutes);
app.use("/api/v1/chatbot", chatbotRoutes);
app.use("/api/v1/expenses", expenseRoutes);
app.use(
  "/api/v1/fertilizer-recommendations",
  fertilizerRecommendationRoutes
);
app.use("/api/v1/analytics", analyticsRoutes);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to AgriMind Backend API",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AgriMind API is running successfully",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });

});
app.use(errorHandler);

export default app;
