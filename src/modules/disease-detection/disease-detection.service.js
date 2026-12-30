
import axios from "axios";
import FormData from "form-data";

import env from "../../config/environment.js";
import ApiError from "../../utils/ApiError.js";

import Farmer from "../farmers/farmer.model.js";
import DiseaseDetection from "./disease-detection.model.js";
import {getDiseaseInformationByClass,getDiseaseInformationByCrop,} from "../disease-information/disease-information.service.js";

const getFarmerId = async (userId) => {

    const farmer = await Farmer.findOne({
        user: userId,
    }).select("_id");

    if (!farmer) {
        throw new ApiError(404, "Farmer profile not found");
    }

    return farmer._id;
};




export const detectCropDisease = async (userId, file) => {

    if (!file || !file.buffer) {
        throw new ApiError(400, "Please upload a leaf image");
    }

    const farmerId = await getFarmerId(userId);

    const formData = new FormData();

    formData.append(
        "file",
        file.buffer,
        {
            filename: file.originalname,
            contentType: file.mimetype,
        }
    );

    let prediction;

    try {

        const response = await axios.post(
            `${env.AI_SERVICE_URL}/api/v1/disease-detection/predict`,
            formData,
            {
                headers: formData.getHeaders(),
                timeout: 100000,
                maxBodyLength: 5 * 1024 * 1024,
            }
        );

        prediction = response.data;

    } catch (error) {

        if (error.response) {
            throw new ApiError(
                502,
                "Disease detection AI service returned an error"
            );
        }

        if (error.code === "ECONNABORTED") {
            throw new ApiError(
                504,
                "Disease detection AI service timed out"
            );
        }

        throw new ApiError(
            503,
            "Disease detection AI service is currently unavailable"
        );
    }




    if (
        prediction?.success !== true ||
        !prediction.prediction ||
        !Array.isArray(prediction.alternatives) ||
        typeof prediction.model !== "string" ||
        typeof prediction.disclaimer !== "string"
    ) {
        throw new ApiError(
            502,
            "Invalid response received from disease detection AI service"
        );
    }

    const { crop, disease, status, confidence } = prediction.prediction;

    if (
        typeof crop !== "string" ||
        typeof disease !== "string" ||
        !["healthy", "disease_detected"].includes(status) ||
        typeof confidence !== "number" ||
        !Number.isFinite(confidence) ||
        confidence < 0 ||
        confidence > 100
    ) {
        throw new ApiError(
            502,
            "Invalid prediction data received from AI service"
        );
    }



    const detection = await DiseaseDetection.create({
        farmer: farmerId,

        image: {
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
        },

        prediction: prediction.prediction,

        alternatives: prediction.alternatives,

        model: prediction.model,

        disclaimer: prediction.disclaimer,
    });


    return detection;
};




export const getDiseaseDetectionHistory = async (userId) => {

    const farmerId = await getFarmerId(userId);

    const history = await DiseaseDetection.find({
        farmer: farmerId,
    }).sort({
        createdAt: -1,
    });

    return history;
};




export const getDiseaseDetectionById = async (
    userId,
    detectionId
) => {

    const farmerId = await getFarmerId(userId);

    const detection = await DiseaseDetection.findOne({
        _id: detectionId,
        farmer: farmerId,
    });

    if (!detection) {
        throw new ApiError(404, "Disease detection record not found");
    }

    return detection;
};

export const getDiseaseAdvisory = async (userId, detectionId) => {

    const detection = await getDiseaseDetectionById(userId, detectionId);
    const prediction = detection.prediction;

    let diseaseInfo = null;


    if (prediction.className) {
        diseaseInfo = getDiseaseInformationByClass(
            prediction.className
        );
    }


    if (!diseaseInfo) {
        const cropDiseases = getDiseaseInformationByCrop(
            prediction.crop
        );

        diseaseInfo = cropDiseases.find(
            (item) =>
                item.disease.toLowerCase() ===prediction.disease.toLowerCase()
        );
    }

    if (!diseaseInfo) {
        throw new ApiError(404,"Disease advisory information not found for this prediction");
    }

    return {
        detectionId: detection._id,
        crop: prediction.crop,
        predictedDisease: prediction.disease,
        status: prediction.status,
        confidence: prediction.confidence,
        model: detection.model,

        advisory: {
            pathogen: diseaseInfo.pathogen,
            symptoms: diseaseInfo.symptoms,
            favourableConditions: diseaseInfo.favourableConditions,
            management: diseaseInfo.management,
            prevention: diseaseInfo.prevention,
            caution: diseaseInfo.caution,
        },

        disclaimer: detection.disclaimer,
        advisorySource: "static_knowledge_base",
        generatedAt: new Date(),
    };
};
