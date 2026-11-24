
import mongoose from "mongoose";

const diseaseDetectionSchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true,
        },

        image: {
            originalName: {
                type: String,
                required: true,
                trim: true,
            },

            mimeType: {
                type: String,
                required: true,
            },

            size: {
                type: Number,
                required: true,
                min: 1,
            },
        },

        prediction: {
            crop: {
                type: String,
                required: true,
                trim: true,
            },

            disease: {
                type: String,
                required: true,
                trim: true,
            },

            status: {
                type: String,
                enum: ["healthy", "disease_detected"],
                required: true,
            },

            confidence: {
                type: Number,
                required: true,
                min: 0,
                max: 100,
            },
        },

        alternatives: [
            {
                crop: {
                    type: String,
                    required: true,
                },

                disease: {
                    type: String,
                    required: true,
                },

                status: {
                    type: String,
                    enum: ["healthy", "disease_detected"],
                    required: true,
                },

                confidence: {
                    type: Number,
                    required: true,
                    min: 0,
                    max: 100,
                },
            },
        ],

        model: {
            type: String,
            required: true,
            default: "MobileNetV2",
        },

        disclaimer: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

diseaseDetectionSchema.index({
    farmer: 1,
    createdAt: -1,
});

const DiseaseDetection = mongoose.model(
    "DiseaseDetection",
    diseaseDetectionSchema
);

export default DiseaseDetection;
