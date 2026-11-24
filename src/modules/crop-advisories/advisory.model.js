
import mongoose from "mongoose";

const advisorySchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true,
        },

        recommendation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Recommendation",
            required: true,
        },

        cropName: {type: String,required: true,trim: true,},
        recommendationConfidence: {type: Number,min: 0,max: 100,required: true,},

advisorySummary: {type: String,required: true,trim: true,},

soilAnalysis: {
    summary: {
        type: String,
        required: true,
    },

    observations: [{
        parameter: {
            type: String,
            required: true,
        },

        reading: {
            type: Number,
            required: true,
        },

        status: {
            type: String,
            required: true,
        },

        message: {
            type: String,
            required: true,
        },
    }],

    limitations: [{
        type: String,
    }],
},

       irrigationAdvice: {
    rainfallStatus: {
        type: String,
        enum: ["low", "moderate", "high"],
        required: true,
    },

    observation: {
        type: String,
        required: true,
    },

    advice: {
        type: String,
        required: true,
    },

    warning: {
        type: String,
        required: true,
    },
},

      fertilizerAdvice: {
    summary: {
        type: String,
        required: true,
    },

    nutrientObservations: [{
        type: String,
    }],

    recommendation: {
        type: String,
        required: true,
    },

    precautions: [{
        type: String,
    }],
},

        cropCareTips: [{
            type: String,
        }],

        generalWarnings: [{
            type: String,
        }],

        advisorySource: { type: String,enum: ["rule_based", "gemini_ai"],default: "rule_based", },
    },
    {
        timestamps: true,
    }
);

advisorySchema.index(
  { farmer: 1, recommendation: 1 },
  {
    unique: true,
    name: "unique_farmer_recommendation_advisory",
  }
);

const Advisory = mongoose.model(
    "Advisory",
    advisorySchema
);

export default Advisory;
