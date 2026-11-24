
import mongoose from "mongoose";

const fertilizerRecommendationSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
      index: true,
    },

    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
    },

    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Crop",
      required: true,
    },

    cropName: {
      type: String,
      required: true,
      trim: true,
    },

    region: {
      type: String,
      required: true,
      enum: ["Delhi", "Haryana", "Punjab"],
    },

    soilTest: {
      nitrogen: {
        type: Number,
        required: true,
        min: 0,
      },

      phosphorus: {
        type: Number,
        required: true,
        min: 0,
      },

      potassium: {
        type: Number,
        required: true,
        min: 0,
      },

      ph: {
        type: Number,
        required: true,
        min: 0,
        max: 14,
      },

      testedAt: {
        type: Date,
        required: true,
      },

      nutrientUnit: {
        type: String,
        required: true,
        enum: ["kg/ha", "mg/kg", "ppm"],
      },
    },

    farmArea: {
      value: {
        type: Number,
        required: true,
        min: 0.01,
      },

      unit: {
        type: String,
        required: true,
        enum: ["acre", "hectare"],
      },
    },

    growthStage: {
      type: String,
      enum: [
        "pre_sowing",
        "sowing",
        "vegetative",
        "flowering",
        "fruiting",
        "maturity",
      ],
      required: true,
    },

    recommendations: [
      {
        fertilizerName: {
          type: String,
          required: true,
          trim: true,
        },

        inventoryItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Inventory",
          default: null,
        },

        nutrientComposition: {
          nitrogen: { type: Number, min: 0, default: 0 },
          phosphorus: { type: Number, min: 0, default: 0 },
          potassium: { type: Number, min: 0, default: 0 },
        },

        requiredQuantity: {
          type: Number,
          min: 0,
          required: true,
        },

        unit: {
          type: String,
          enum: ["kg", "g", "ton", "litre"],
          required: true,
        },

        unitPrice: {
          type: Number,
          min: 0,
          default: 0,
        },

        estimatedCost: {
          type: Number,
          min: 0,
          required: true,
        },

        availableStock: {
          type: Number,
          min: 0,
          default: 0,
        },

        stockStatus: {
          type: String,
          enum: ["available", "low_stock", "not_in_inventory"],
          default: "not_in_inventory",
        },
      },
    ],

    totalEstimatedCost: {
      type: Number,
      min: 0,
      required: true,
      default: 0,
    },

    explanation: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    precautions: [
      {
        type: String,
        trim: true,
      },
    ],

recommendationSource: {
  type: String,
  enum: [
    "rule_based",
    "ai_assisted",
    "pending_verified_data",
  ],
  default: "pending_verified_data",
},
status: {
  type: String,
  enum: [
    "pending_review",
    "generated",
    "reviewed",
    "applied",
  ],
  default: "pending_review",
},
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

fertilizerRecommendationSchema.index({
  farmer: 1,
  createdAt: -1,
});

fertilizerRecommendationSchema.index({
  crop: 1,
  isActive: 1,
});

const FertilizerRecommendation = mongoose.model(
  "FertilizerRecommendation",
  fertilizerRecommendationSchema
);

export default FertilizerRecommendation;
