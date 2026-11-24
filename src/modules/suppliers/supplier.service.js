
import Supplier from "./supplier.model.js";
import Farmer from "../farmers/farmer.model.js";
import ApiError from "../../utils/ApiError.js";

const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId });
  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};

export const createSupplier = async (userId, data) => {
  const farmerId = await getFarmerId(userId);
  const supplier = await Supplier.create({
    ...data,
    farmer: farmerId,
  });

  return supplier;
};

export const getAllSuppliers = async (userId, filters = {}) => {
  const farmerId = await getFarmerId(userId);

  const query = {farmer: farmerId,isActive: true,};

  if (filters.category) {
    query.suppliedCategories = filters.category;
  }

  if (filters.search) {
    const searchRegex = new RegExp(
      filters.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    query.$or = [
      { supplierName: searchRegex },
      { companyName: searchRegex },
      { phone: searchRegex },
      { email: searchRegex },
    ];
  }

  return Supplier.find(query).sort({ createdAt: -1 });
};

export const getSupplierById = async (userId, supplierId) => {
  const farmerId = await getFarmerId(userId);

  const supplier = await Supplier.findOne({_id: supplierId,farmer: farmerId,isActive: true,
  });

  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }

  return supplier;
};

export const updateSupplier = async (userId, supplierId, data) => {
  const farmerId = await getFarmerId(userId);

  const supplier = await Supplier.findOneAndUpdate(
    {
      _id: supplierId,
      farmer: farmerId,
      isActive: true,
    },
    { $set: data },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }

  return supplier;
};

export const deleteSupplier = async (userId, supplierId) => {
  const farmerId = await getFarmerId(userId);

  const supplier = await Supplier.findOneAndUpdate(
    {
      _id: supplierId,
      farmer: farmerId,
      isActive: true,
    },
    { $set: { isActive: false } },
    { new: true }
  );

  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }

  return supplier;
};
