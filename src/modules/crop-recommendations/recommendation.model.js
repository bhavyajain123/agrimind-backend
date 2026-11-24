
import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true,
            index: true,
        },

        inputParameters: {
            N: {type: Number, required: true,},
            P: {type: Number, required: true,},
            K: { type: Number,required: true,},
            temperature: { type: Number,required: true,},
            humidity: {type: Number,required: true,},
            ph: {type: Number,required: true,},
            rainfall: {type: Number,required: true,},
        },

        recommendedCrop: {
            type: String,
            required: true,
            trim: true,
        },

        confidence: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },

        alternatives: [
            {
                crop: {type: String,required: true,},
                confidence: {
                    type: Number,
                    required: true,
                    min: 0,
                    max: 100,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

recommendationSchema.index({farmer: 1,createdAt: -1,});
const Recommendation = mongoose.model("Recommendation", recommendationSchema);

export default Recommendation;
