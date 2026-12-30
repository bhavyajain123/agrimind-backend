
import axios from "axios";
import env from "../../config/environment.js";
import ApiError from "../../utils/ApiError.js";

export const getCropRecommendation = async (inputData) => {
    try {
        const response = await axios.post(
            `${env.AI_SERVICE_URL}/api/v1/crop-recommendations/predict`,
            inputData,
            {
                timeout: 100000,
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );

        return response.data;

    } catch (error) {

        if (error.response) {
            if (error.response.status === 422) {
                throw new ApiError(422,"Invalid crop recommendation input");
            }

            throw new ApiError(502,"AI service returned an error");
        }

        if (error.code === "ECONNABORTED") {
            throw new ApiError(504,"AI service request timed out" );
        }

        throw new ApiError(
            503,
            "Crop recommendation service is currently unavailable"
        );
    }
};
