// middlewares/multer.middleware.js
import multer from "multer";

// Your existing configuration
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
];

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error(
      "Invalid file type. Only image and video files are allowed."
    );
    error.status = 400;
    cb(error, false);
  }
};

// Base upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter,
});

// Specialized configurations for different file types
export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for avatars
  fileFilter: (req, file, cb) => {
    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (allowedImageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const error = new Error(
        "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed for avatars."
      );
      error.status = 400;
      cb(error, false);
    }
  },
});

export const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for resumes
  fileFilter: (req, file, cb) => {
    const allowedDocTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    ];

    if (allowedDocTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const error = new Error(
        "Invalid file type. Only PDF and Word documents are allowed for resumes."
      );
      error.status = 400;
      cb(error, false);
    }
  },
});

export default upload;
