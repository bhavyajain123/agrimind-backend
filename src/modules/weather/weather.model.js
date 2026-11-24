
import mongoose from "mongoose";

const weatherSchema = new mongoose.Schema(
  {
    farmer: {type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true,index: true, },

    farm: { type: mongoose.Schema.Types.ObjectId,ref: "Farm",required: true,},

    location: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90,
      },

      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180,
      },
    },

    weatherDate: {type: Date,required: true,},

    temperature: {type: Number, required: true,},
    temperatureMin: {type: Number,},

    feelsLike: {type: Number,},

    humidity: {type: Number,min: 0, max: 100, },
    rainfall: {type: Number,min: 0, default: 0,},
    precipitationProbability: {type: Number,min: 0,max: 100,},

    windSpeed: {type: Number,min: 0,},

    weatherCode: {
      type: Number,
    },

    weatherDescription: {type: String,trim: true, },

    dataType: {
      type: String,
      enum: ["current", "forecast"],
      required: true,
    },

    dataSource: {type: String,default: "open-meteo",},
  },
  {
    timestamps: true,
  }
);


weatherSchema.index({farmer: 1,farm: 1,weatherDate: -1,});


weatherSchema.index(
  {farm: 1,weatherDate: 1,dataType: 1,},
  {
    unique: true,
  }
);

const Weather = mongoose.model("Weather", weatherSchema);

export default Weather;
