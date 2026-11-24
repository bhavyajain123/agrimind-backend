
import Farmer from "../farmers/farmer.model.js";
import Crop from "../crops/crop.model.js";
import CropSale from "./sale.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId });

  if (!farmer) {throw new ApiError(404, "Farmer profile not found");}

  return farmer._id;
};

const verifyCropOwnership = async (cropId, farmerId) => {
  const crop = await Crop.findOne({  _id: cropId,isActive: true,
  }).populate({path: "farm",select: "farmer isActive",});

  if (!crop || !crop.farm || !crop.farm.isActive) {
    throw new ApiError(404, "Crop not found");
  }

  if (crop.farm.farmer.toString() !== farmerId.toString()) {
    throw new ApiError(404, "Crop not found");
  }

  return crop;
};


export const createCropSale = async (userId, data) => {
  const farmerId = await getFarmerId(userId);
  const crop = await verifyCropOwnership(data.crop,farmerId);
  const totalAmount = Number(
    (data.quantity * data.pricePerUnit).toFixed(2)
  );

  const sale = await CropSale.create({
    farmer: farmerId,
    crop: crop._id,
    buyerName: data.buyerName,
    quantity: data.quantity,
    unit: data.unit,
    pricePerUnit: data.pricePerUnit,
    totalAmount,
    saleDate: data.saleDate
      ? new Date(data.saleDate)
      : new Date(),
    notes: data.notes || "",
  });

  return sale;
};


export const getCropSales = async (userId, cropId) => {
  const farmerId = await getFarmerId(userId);

  await verifyCropOwnership(cropId, farmerId);

  return CropSale.find({farmer: farmerId,crop: cropId, isActive: true,
  }).sort({
    saleDate: -1,
  });
};
