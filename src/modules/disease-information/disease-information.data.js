
const diseaseInformation = [
    {
        crop: "Potato",
        disease: "Early Blight",
        className: "Potato___Early_blight",
        pathogen: "Alternaria solani",

        symptoms: [
            "Small dark brown spots usually appear on older leaves.",
            "Spots may develop concentric target-like rings.",
            "Affected leaf tissue may turn yellow and dry.",
            "Severe infection can cause premature leaf drop."
        ],

        favourableConditions: [
            "Moderate to warm temperatures.",
            "High humidity and prolonged leaf wetness.",
            "Infected crop debris and susceptible plant material."
        ],

        management: [
            "Inspect older leaves regularly for early symptoms.",
            "Remove severely affected plant material where appropriate.",
            "Maintain suitable spacing and airflow between plants.",
            "Avoid unnecessary overhead irrigation.",
            "Use healthy planting material and follow crop rotation practices."
        ],

        prevention: [
            "Use healthy certified seed tubers.",
            "Remove infected crop residues appropriately.",
            "Avoid continuous cultivation of susceptible crops in the same field.",
            "Monitor plants regularly throughout the growing season."
        ],

        caution: "Leaf symptoms alone cannot confirm early blight. Similar symptoms can occur in other plant disorders."
    },

    {
        crop: "Potato",
        disease: "Late Blight",
        className: "Potato___Late_blight",
        pathogen: "Phytophthora infestans",

        symptoms: [
            "Dark green or water-soaked patches may develop on leaves.",
            "Lesions can enlarge rapidly under favourable conditions.",
            "White growth may appear on the underside of infected leaves in humid conditions.",
            "Stems and potato tubers may also become infected."
        ],

        favourableConditions: [
            "Cool and wet weather.",
            "High humidity and prolonged leaf wetness.",
            "Infected seed tubers and other sources of infection."
        ],

        management: [
            "Inspect the crop frequently, particularly during cool and wet weather.",
            "Separate and manage suspected infected plant material appropriately.",
            "Avoid overhead watering where practical.",
            "Maintain suitable field drainage.",
            "Contact a local agricultural expert promptly if late blight is suspected."
        ],

        prevention: [
            "Use certified healthy seed potatoes.",
            "Remove volunteer potato plants and manage cull piles.",
            "Consider locally suitable resistant varieties.",
            "Monitor local late blight warnings and weather conditions."
        ],

        caution: "Late blight can spread rapidly. Suspected outbreaks should be assessed promptly by an agricultural specialist."
    },

    {
        crop: "Potato",
        disease: "Healthy",
        className: "Potato___healthy",
        pathogen: null,

        symptoms: [
            "The model classified the submitted image as healthy.",
            "No supported disease pattern was identified by this prediction."
        ],

        favourableConditions: [],

        management: [
            "Continue regular crop inspections.",
            "Monitor leaf colour and plant growth.",
            "Maintain suitable irrigation and drainage."
        ],

        prevention: [
            "Use healthy planting material.",
            "Maintain field hygiene.",
            "Monitor the crop for new symptoms."
        ],

        caution: "A healthy prediction does not guarantee that the entire plant or crop is disease-free."
    },

    {
        crop: "Tomato",
        disease: "Early Blight",
        className: "Tomato_Early_blight",
        pathogen: "Alternaria species, commonly Alternaria solani and Alternaria tomatophila",

        symptoms: [
            "Small dark spots commonly appear on older lower leaves.",
            "Spots may develop concentric target-like rings.",
            "Yellowing can develop around affected areas.",
            "Stems and fruits may also develop lesions."
        ],

        favourableConditions: [
            "Moderate to warm temperatures.",
            "High humidity and leaf wetness.",
            "Infected plant debris and susceptible host plants."
        ],

        management: [
            "Inspect lower leaves regularly.",
            "Remove affected leaves where appropriate without excessive pruning.",
            "Improve airflow through suitable plant spacing and support.",
            "Water near the soil surface where practical.",
            "Manage infected plant debris appropriately."
        ],

        prevention: [
            "Use healthy seeds and transplants.",
            "Practice crop rotation with suitable non-host crops.",
            "Use mulch to reduce soil splash where appropriate.",
            "Monitor plants regularly for early symptoms."
        ],

        caution: "Early blight symptoms can resemble other leaf diseases. Confirm uncertain cases with an agricultural expert."
    },

    {
        crop: "Tomato",
        disease: "Late Blight",
        className: "Tomato_Late_blight",
        pathogen: "Phytophthora infestans",

        symptoms: [
            "Water-soaked green or brown patches may appear on leaves.",
            "Dark lesions can spread across leaves and stems.",
            "White growth may appear on infected leaf undersides during humid weather.",
            "Tomato fruits may develop firm dark lesions."
        ],

        favourableConditions: [
            "Cool and wet weather.",
            "High humidity and prolonged leaf wetness.",
            "Infected tomato or potato plant material."
        ],

        management: [
            "Inspect plants frequently during cool and wet weather.",
            "Remove and manage suspected infected plant material appropriately.",
            "Keep foliage dry where practical.",
            "Improve airflow through suitable plant spacing and support.",
            "Seek prompt advice from a local agricultural specialist."
        ],

        prevention: [
            "Use healthy transplants.",
            "Monitor nearby potato and tomato crops.",
            "Avoid excessive overhead irrigation.",
            "Follow local disease monitoring and crop sanitation practices."
        ],

        caution: "Late blight can spread rapidly. Seek expert assessment rather than relying only on an image prediction."
    },

    {
        crop: "Tomato",
        disease: "Healthy",
        className: "Tomato_healthy",
        pathogen: null,

        symptoms: [
            "The model classified the submitted image as healthy.",
            "No supported disease pattern was identified by this prediction."
        ],

        favourableConditions: [],

        management: [
            "Continue regular leaf and stem inspections.",
            "Monitor plant growth and fruit development.",
            "Maintain suitable irrigation and field drainage."
        ],

        prevention: [
            "Use healthy seeds and transplants.",
            "Maintain suitable plant spacing.",
            "Remove unwanted weeds and maintain field hygiene.",
            "Monitor for new disease symptoms."
        ],

        caution: "A healthy prediction does not guarantee that the entire plant or crop is disease-free."
    }
];

export default diseaseInformation;
