
import Farmer from "../farmers/farmer.model.js";
import Recommendation from "../crop-recommendations/recommendation.model.js";
import Advisory from "./advisory.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
    const farmer = await Farmer.findOne({ user: userId });

    if (!farmer) {throw new ApiError(404, "Farmer profile not found");}

    return farmer._id;
};



const generateSoilAnalysis = (soil) => {
    const observations = [];

    if (soil.ph < 5.5) {
        observations.push({
            parameter: "pH",
            reading: soil.ph,
            status: "low",
            message: "The submitted pH value indicates acidic soil conditions. Check the actual soil test report before considering any pH correction."
        });
    } else if (soil.ph > 7.5) {
        observations.push({
            parameter: "pH",
            reading: soil.ph,
            status: "high",
            message: "The submitted pH value indicates alkaline soil conditions. Nutrient availability may vary, so verify through a soil test."
        });
    } else {
        observations.push({
            parameter: "pH",
            reading: soil.ph,
            status: "normal",
            message: "The submitted pH value is within a commonly suitable range for many crops."
        });
    }

    if (soil.N < 50) {
        observations.push({
            parameter: "Nitrogen",
            reading: soil.N,
            status: "relatively_low",
            message: "The nitrogen input is relatively low on the crop recommendation model's input scale."
        });
    } else {
        observations.push({
            parameter: "Nitrogen",
            reading: soil.N,
            status: "no_low_signal",
            message: "The model input does not indicate a relatively low nitrogen reading under the current heuristic."
        });
    }


    if (soil.P < 25) {
        observations.push({
            parameter: "Phosphorus",
            reading: soil.P,
            status: "relatively_low",
            message: "The phosphorus input is relatively low on the crop recommendation model's input scale."
        });
    } else {
        observations.push({
            parameter: "Phosphorus",
            reading: soil.P,
            status: "no_low_signal",
            message: "The model input does not indicate a relatively low phosphorus reading under the current heuristic."
        });
    }

    if (soil.K < 25) {
        observations.push({
            parameter: "Potassium",
            reading: soil.K,
            status: "relatively_low",
            message: "The potassium input is relatively low on the crop recommendation model's input scale."
        });
    } else {
        observations.push({
            parameter: "Potassium",
            reading: soil.K,
            status: "no_low_signal",
            message: "The model input does not indicate a relatively low potassium reading under the current heuristic."
        });
    }

    return {
        summary: "Soil parameter observations generated from submitted crop recommendation inputs.",
        observations,
        limitations: [
            "NPK thresholds are preliminary application-level heuristics, not laboratory soil fertility classifications.",
            "Confirm pH and nutrient readings using a locally conducted soil test.",
            "Do not determine fertilizer dosage from these observations alone."
        ]
    };
};




const generateIrrigationAdvice = (cropName, soil) => {
    const crop = cropName.toLowerCase();
    const rainfall = soil.rainfall;

    // Crop-specific irrigation guidance
    const cropGuidance = {
        rice: "Rice requires carefully managed water availability. Monitor field water levels according to crop growth stage and maintain suitable drainage.",

        maize: "Maize needs adequate soil moisture, especially during flowering and grain development. Avoid prolonged waterlogging and moisture stress.",

        cotton: "Cotton requires careful moisture management during flowering and boll development. Monitor soil moisture and maintain proper drainage.",

        chickpea: "Chickpea generally performs better in well-drained soil. Avoid excessive irrigation and monitor moisture during flowering and pod development.",

        pigeonpeas: "Pigeon pea is relatively drought tolerant. Monitor soil moisture during flowering and pod development, while avoiding waterlogging.",

        mungbean: "Mungbean requires suitable soil moisture during flowering and pod formation. Avoid excessive irrigation and maintain proper drainage.",

        banana: "Banana requires regular soil moisture. Monitor moisture frequently and maintain suitable drainage around the root zone.",

        mango: "Mango irrigation depends on tree age, season and growth stage. Monitor soil moisture and avoid excessive watering.",

        grapes: "Grapes require careful irrigation management according to vine growth stage and weather. Avoid excessive moisture around the root zone.",

        jute: "Jute needs suitable soil moisture during active growth. Monitor rainfall and ensure excess water can drain from the field.",

        coffee: "Coffee requires suitable soil moisture during active growth. Adjust irrigation according to rainfall, plant age and local conditions."
    };

    const cropAdvice = cropGuidance[crop] ||
        `Monitor soil moisture regularly and provide irrigation to ${cropName} according to crop growth stage and local weather.`;

    if (rainfall < 50) {
        return {
            rainfallStatus: "low",
            observation: "The submitted rainfall input is relatively low.",
            advice: cropAdvice,
            warning: "Monitor soil moisture carefully to identify possible moisture stress."
        };
    }

    if (rainfall > 250) {
        return {
            rainfallStatus: "high",
            observation: "The submitted rainfall input is relatively high.",
            advice: cropAdvice,
            warning: "Inspect the field for waterlogging and ensure suitable drainage."
        };
    }

    return {
        rainfallStatus: "moderate",
        observation: "The submitted rainfall input falls within the application's intermediate range.",
        advice: cropAdvice,
        warning: "Continue monitoring soil moisture and local weather conditions."
    };
};





const generateFertilizerAdvice = (cropName, soil) => {
    const crop = cropName.toLowerCase();

    // Crop-specific nutrient management guidance
    const cropNutrientGuidance = {
        rice: "For rice, review nitrogen management across crop growth stages and check phosphorus and potassium requirements using a soil test.",

        maize: "For maize, review nitrogen availability and assess phosphorus and potassium requirements, particularly in relation to crop growth and soil-test results.",

        cotton: "For cotton, assess balanced nutrient requirements throughout vegetative growth, flowering and boll development using local soil-test recommendations.",

        chickpea: "For chickpea, review phosphorus and other nutrient requirements through a soil test. Avoid unnecessary nitrogen application without crop-specific guidance.",

        pigeonpeas: "For pigeon pea, assess phosphorus and potassium requirements and follow locally recommended nutrient management practices.",

        mungbean: "For mungbean, review phosphorus and other nutrient requirements based on soil-test results and local agricultural recommendations.",

        banana: "For banana, monitor nutrient requirements throughout vegetative growth and fruit development. Use soil-test results to plan balanced nutrient management.",

        mango: "For mango, consider tree age, growth stage and soil-test results when planning nutrient management. Avoid applying fertilizer without assessing orchard requirements.",

        grapes: "For grapes, assess nutrient requirements according to vine growth and fruit development. Use soil and, where appropriate, plant analysis to guide nutrient management.",

        jute: "For jute, review nutrient requirements according to crop growth stage and local soil conditions. Follow region-specific fertilizer recommendations.",

        coffee: "For coffee, assess nutrient requirements according to plant age, growth stage and soil-test results. Follow locally recommended nutrient management practices."
    };


    const nutrientObservations = [];

    if (soil.N < 50) {
        nutrientObservations.push(
            "Nitrogen input is relatively low on the model input scale. Verify nitrogen availability through a soil test."
        );
    }

    if (soil.P < 25) {
        nutrientObservations.push(
            "Phosphorus input is relatively low on the model input scale. Review phosphorus availability through a soil test."
        );
    }

    if (soil.K < 25) {
        nutrientObservations.push(
            "Potassium input is relatively low on the model input scale. Verify potassium availability through a soil test."
        );
    }

    const cropGuidance =
        cropNutrientGuidance[crop] ||
        `For ${cropName}, review crop-specific nutrient requirements using a soil test and local agricultural recommendations.`;

    let nutrientSummary;

    if (nutrientObservations.length > 0) {
        nutrientSummary = nutrientObservations.join(" ");
    } else {
        nutrientSummary =
            "The current model-input thresholds do not flag a relatively low NPK reading. This does not confirm that all nutrients are sufficient.";
    }

    return {
        summary: cropGuidance,
        nutrientObservations: nutrientObservations,
        recommendation: nutrientSummary,
        precautions: [
            "NPK thresholds are preliminary heuristics based on the crop recommendation model input scale.",
            "Do not use these values alone to calculate fertilizer quantities.",
            "Confirm nutrient requirements through a laboratory soil test.",
            "Follow local agricultural department or qualified agronomist recommendations before fertilizer application."
        ]
    };
};




const generateCropCareTips = (cropName) => {
    const crop = cropName.toLowerCase();

    const cropSpecificTips = {
        rice: [
            "Monitor weeds during the early growth stages.",
            "Inspect plants regularly for common pests and diseases.",
            "Maintain suitable field water levels according to crop stage.",
            "Monitor crop maturity before planning harvest."
        ],

        maize: [
            "Monitor leaves and stems for pest damage.",
            "Keep the field free from excessive weed competition.",
            "Observe crop development during flowering and grain formation.",
            "Check that field drainage is adequate."
        ],

        cotton: [
            "Inspect plants regularly for sucking pests and boll damage.",
            "Monitor flowering and boll development.",
            "Remove weeds that compete with cotton plants.",
            "Maintain proper drainage after heavy rainfall."
        ],

        chickpea: [
            "Monitor plants for pod borer and disease symptoms.",
            "Avoid excessive soil moisture around the roots.",
            "Inspect flowering and pod development regularly.",
            "Maintain suitable weed management practices."
        ],

        pigeonpeas: [
            "Inspect plants regularly for pod borer and other pest symptoms.",
            "Monitor flowering and pod formation.",
            "Maintain suitable drainage around plant roots.",
            "Remove weeds that compete with young plants."
        ],

        mungbean: [
            "Inspect leaves for insect damage and disease symptoms.",
            "Monitor flowering and pod development.",
            "Avoid excessive irrigation and maintain proper drainage.",
            "Keep the field free from excessive weed competition."
        ],

        banana: [
            "Remove dry and damaged leaves when appropriate.",
            "Monitor plants for leaf spots and pest symptoms.",
            "Maintain suitable drainage around plant roots.",
            "Inspect bunch development regularly."
        ],

        mango: [
            "Inspect leaves, branches and fruits for pest or disease symptoms.",
            "Remove dead and damaged branches when appropriate.",
            "Monitor fruit development and orchard hygiene.",
            "Maintain suitable moisture around the root zone."
        ],

        grapes: [
            "Inspect leaves and bunches regularly for fungal disease symptoms.",
            "Maintain suitable canopy ventilation.",
            "Monitor fruit development and vine health.",
            "Avoid unnecessary moisture on foliage."
        ],

        jute: [
            "Monitor plant density and remove excessive weeds.",
            "Inspect stems and leaves for pest damage.",
            "Maintain suitable soil moisture and drainage.",
            "Monitor crop maturity before harvesting."
        ],

        coffee: [
            "Inspect coffee plants regularly for leaf rust and pest symptoms.",
            "Maintain suitable shade and canopy management.",
            "Remove diseased plant material where appropriate.",
            "Monitor fruit development and maintain field hygiene."
        ]
    };

    return cropSpecificTips[crop] || [
        `Monitor the growth and health of ${cropName} regularly.`,
        "Check for pest and disease symptoms during field inspections.",
        "Maintain suitable drainage and remove unwanted weeds.",
        "Follow region-specific crop management and harvesting guidance."
    ];
};
const generateAdvisorySummary = (
    cropName,
    confidence,
    soilAnalysis,
    irrigationAdvice,
    fertilizerAdvice
) => {
    const soilSummary = soilAnalysis.summary;

    return `${cropName} is the recommended crop with a model confidence score of ${confidence}%. ${soilSummary} ${irrigationAdvice.observation} ${fertilizerAdvice.summary} Follow the crop-care guidance and verify soil and nutrient requirements through local agricultural advice.`;
};



export const generateCropAdvisory = async (userId, recommendationId) => {
    const farmerId = await getFarmerId(userId);

    const recommendation = await Recommendation.findOne({
        _id: recommendationId,
        farmer: farmerId,
    });

    if (!recommendation) {
        throw new ApiError(404, "Crop recommendation not found");
    }


    const existingAdvisory = await Advisory.findOne({
        farmer: farmerId,
        recommendation: recommendation._id,
    }).sort({ createdAt: -1 });

    if (existingAdvisory) {
        return existingAdvisory;
    }

    const soil = recommendation.inputParameters;
    const cropName = recommendation.recommendedCrop;
    const confidence = recommendation.confidence;


    const soilAnalysis = generateSoilAnalysis(soil);
    const irrigationAdvice = generateIrrigationAdvice(cropName, soil);
    const fertilizerAdvice = generateFertilizerAdvice(cropName, soil);
    const cropCareTips = generateCropCareTips(cropName);

    const advisorySummary = generateAdvisorySummary(
        cropName,
        confidence,
        soilAnalysis,
        irrigationAdvice,
        fertilizerAdvice
    );

    const advisoryData = {
        farmer: farmerId,
        recommendation: recommendation._id,
        cropName,
        recommendationConfidence: confidence,
        advisorySummary,
        soilAnalysis,
        irrigationAdvice,
        fertilizerAdvice,
        cropCareTips,

        generalWarnings: [
            "These suggestions are preliminary and based only on submitted model inputs.",
            "Confirm fertilizer quantities and irrigation schedules with local agricultural experts.",
        ],

        advisorySource: "rule_based",
    };

    const advisory = await Advisory.create(advisoryData);

    return advisory;
};


export const getAdvisoryHistory = async (userId) => {
    const farmerId = await getFarmerId(userId);

    const advisories = await Advisory.find({
        farmer: farmerId,
    })
        .sort({ createdAt: -1 })
        .select("-__v");

    return advisories;
};

export const getAdvisoryById = async (userId, advisoryId) => {
    const farmerId = await getFarmerId(userId);

    const advisory = await Advisory.findOne({_id: advisoryId,farmer: farmerId,}).select("-__v");
    if (!advisory) {throw new ApiError(404, "Crop advisory not found");}

    return advisory;
};
