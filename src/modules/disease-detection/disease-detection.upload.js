
import multer from "multer";
import ApiError from "../../utils/ApiError.js";

const allowedMimeTypes = [ "image/jpeg","image/png","image/webp",];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },

    fileFilter: (req, file, callback) => {

        if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(
                new ApiError(
                    400,
                    "Only JPG, PNG and WEBP images are allowed"
                )
            );
        }

        callback(null, true);
    },
});


export const uploadDiseaseImage = (req, res, next) => {

    upload.single("file")(req, res, (error) => {

        if (error instanceof multer.MulterError) {

            if (error.code === "LIMIT_FILE_SIZE") {
                return next(
                    new ApiError(
                        413,
                        "Image size must not exceed 5 MB"
                    )
                );
            }

            return next(
                new ApiError(
                    400,
                    "Image upload failed: " + error.message
                )
            );
        }

        if (error) {
            return next(error);
        }

        next();
    });
};
