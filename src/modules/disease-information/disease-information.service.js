
import diseaseInformation from "./disease-information.data.js";


export const getAllDiseaseInformation = () => {return diseaseInformation;};

export const getDiseaseInformationByClass = (className) => {
  const disease = diseaseInformation.find(
    (item) => item.className.toLowerCase() === className.toLowerCase()
  );
return disease || null;
};


export const getDiseaseInformationByCrop = (crop) => {
  const normalizedCrop = crop.trim().toLowerCase();

  return diseaseInformation.filter(
    (item) => item.crop.toLowerCase() === normalizedCrop
  );
};
