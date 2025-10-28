/* eslint-disable no-console */
/* eslint-disable no-undef */
import { Readable } from "stream";
import cloudinary from "../cloudinary/index.js";

export const uploadToCloudinary = (buffer, fileType, folder) => {
  return new Promise((resolve, reject) => {
    // Validate inputs
    if (!buffer) {
      return reject(new Error("Buffer is required"));
    }

    if (!fileType || typeof fileType !== "string") {
      return reject(
        new Error(
          `Invalid fileType: ${fileType}. Expected string but got ${typeof fileType}`
        )
      );
    }

    if (!folder || typeof folder !== "string") {
      return reject(
        new Error(
          `Invalid folder: ${folder}. Expected string but got ${typeof folder}`
        )
      );
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: fileType.startsWith("video") ? "video" : "image",
        folder,
        eager: fileType.startsWith("video")
          ? [
              {
                width: 400,
                height: 300,
                crop: "thumb",
                gravity: "auto",
                format: "jpg",
              },
            ]
          : undefined,
        eager_async: fileType.startsWith("video"),
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return reject(error);
        }
        console.log("Cloudinary upload success:", result.public_id);
        resolve(result);
      }
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
};
