/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */
/* eslint-disable no-console */
import prisma from "../../db/db.config.js";
import catchAsync from "../../utils/catch.async.js";
import { deleteFromCloudinary } from "../../utils/delete.cloudinary.js";
import { uploadToCloudinary } from "../../utils/upload.cloudinary.js";


export const createCategory = catchAsync(async (req, res) => {
    const { name } = req.body;
    const response = await prisma.courseCategory.create({ data: { name } });

    res.status(201).json({ success: true, message: "Course category created successfully", data: response });
});

export const getAllCategory = catchAsync(async (req, res) => {
    const response = await prisma.courseCategory.findMany();

    res.status(201).json({ success: true, message: "Course category fetch successfully", data: response });
});

export const updateCategory = catchAsync(async (req, res) => {
    const { categoryId: id } = req.params;
    const { name } = req.body;
    const response = await prisma.courseCategory.update({ where: { id }, data: { name } });

    res.status(201).json({ success: true, message: "Course category update successfully", data: response });
});

export const createCourse = catchAsync(async (req, res) => {
    const { title, slug, description, whoShouldAttend, presenterName, presenterTitle, presenterBio, learningObjectives, duration, credit, categoryId, character } = req.body;

    if (!req.files?.thumbnail?.[0] || !req.files?.video?.[0]) {
        return res.status(400).json({
            success: false,
            error: "Both thumbnail and video files are required.",
            received: {
                thumbnail: req.files?.thumbnail ? "✅ Received" : "❌ Missing",
                video: req.files?.video ? "✅ Received" : "❌ Missing"
            }
        });
    }

    if (!title || !slug) return res.status(400).json({ success: false, error: "Title and slug are required." });

    const existingCourse = await prisma.course.findUnique({ where: { slug } });
    if (existingCourse) return res.status(409).json({ success: false, error: "A course with this slug already exists." });

    const imageUpload = await uploadToCloudinary(req.files.thumbnail[0].buffer, "image", "courses");
    if (!imageUpload || !imageUpload.secure_url) throw new Error("Thumbnail upload failed");

    const videoUpload = await uploadToCloudinary(req.files.video[0].buffer, "video", "courses");
    if (!videoUpload || !videoUpload.secure_url) throw new Error("Video upload failed");

    let parsedLearningObjectives = [];
    if (learningObjectives) {
        try {
            parsedLearningObjectives = typeof learningObjectives === 'string' ? JSON.parse(learningObjectives) : learningObjectives;
        } catch (parseError) {
            console.error("Learning objectives parse error:", parseError);
            parsedLearningObjectives = Array.isArray(learningObjectives) ? learningObjectives : [];
        }
    }

    const course = await prisma.course.create({
        data: {
            title,
            slug,
            description,
            whoShouldAttend: whoShouldAttend || null,
            presenterName: presenterName || null,
            presenterTitle: presenterTitle || null,
            presenterBio: presenterBio || null,
            learningObjectives: parsedLearningObjectives,
            duration: duration || null,
            credit: credit || null,
            category: categoryId || null,
            character: character || null,
            image: { url: imageUpload.secure_url, public_id: imageUpload.public_id },
            video: { url: videoUpload.secure_url, public_id: videoUpload.public_id },
            reviews: null,
            user: { connect: { id: "9cd6e7a1-1df2-4be6-9745-1c0110335011" } }
        },
    });

    res.status(201).json({ success: true, message: "Course created successfully", data: course, });
});

// export const updateCourse = catchAsync(async (req, res) => {
//     const { userId } = req.params;
//     const { title, slug, description, whoShouldAttend, presenterName, presenterTitle, presenterBio, learningObjectives, duration, credit, category, character } = req.body;

//     // Check if course exists
//     const existingCourse = await prisma.course.findUnique({ where: { id: parseInt(userId) } });

//     if (!existingCourse) {
//         return res.status(404).json({
//             success: false,
//             error: "Course not found"
//         });
//     }

//     const updateData = {
//         title,
//         slug,
//         description,
//         whoShouldAttend,
//         presenterName,
//         presenterTitle,
//         presenterBio,
//         duration,
//         credit,
//         category,
//         character,
//     };

//     // Parse learningObjectives if provided
//     if (learningObjectives) {
//         updateData.learningObjectives = JSON.parse(learningObjectives);
//     }

//     // Update image if new file provided
//     if (req.files?.image?.[0]) {
//         // Delete old image from Cloudinary
//         if (existingCourse.image?.public_id) {
//             await deleteFromCloudinary(existingCourse.image.public_id);
//         }

//         const imageUpload = await uploadToCloudinary(
//             req.files.image[0].buffer,
//             "courses",
//             "image"
//         );

//         updateData.image = {
//             url: imageUpload.secure_url,
//             public_id: imageUpload.public_id
//         };
//     }

//     // Update video if new file provided
//     if (req.files?.video?.[0]) {
//         // Delete old video from Cloudinary
//         if (existingCourse.video?.public_id) {
//             await deleteFromCloudinary(existingCourse.video.public_id);
//         }

//         const videoUpload = await uploadToCloudinary(
//             req.files.video[0].buffer,
//             "courses",
//             "video"
//         );

//         updateData.video = {
//             url: videoUpload.secure_url,
//             public_id: videoUpload.public_id
//         };
//     }

//     // Update course
//     const updatedCourse = await prisma.course.update({
//         where: { id: parseInt(id) },
//         data: updateData,
//     });

//     res.status(200).json({
//         success: true,
//         message: "✅ Course updated successfully",
//         course: updatedCourse,
//     });
// });

export const updateCourse = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { title, slug, description, whoShouldAttend, presenterName, presenterTitle, presenterBio, learningObjectives, duration, credit, category, character } = req.body;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) return res.status(400).json({ success: false, error: "Invalid course ID format. Must be a valid UUID." });

    const existingCourse = await prisma.course.findUnique({ where: { id } });
    if (!existingCourse) return res.status(404).json({ success: false, error: "Course not found" });

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (slug !== undefined) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (whoShouldAttend !== undefined) updateData.whoShouldAttend = whoShouldAttend;
    if (presenterName !== undefined) updateData.presenterName = presenterName;
    if (presenterTitle !== undefined) updateData.presenterTitle = presenterTitle;
    if (presenterBio !== undefined) updateData.presenterBio = presenterBio;
    if (duration !== undefined) updateData.duration = duration;
    if (credit !== undefined) updateData.credit = credit;
    if (category !== undefined) updateData.category = category;
    if (character !== undefined) updateData.character = character;

    if (learningObjectives) {
        try {
            updateData.learningObjectives = typeof learningObjectives === 'string' ? JSON.parse(learningObjectives) : learningObjectives;
        } catch (parseError) {
            return res.status(400).json({ success: false, error: "Invalid learningObjectives format. Must be a valid JSON array." });
        }
    }

    const imageFile = req.files?.thumbnail?.[0];
    if (imageFile) {
        try {
            if (existingCourse.image?.public_id) {
                try {
                    await deleteFromCloudinary(existingCourse.image.public_id);
                    console.log("🗑️ Old image deleted");
                } catch (deleteError) {
                    console.error("Failed to delete old image:", deleteError);
                }
            }

            const imageUpload = await uploadToCloudinary(imageFile.buffer, imageFile.mimetype, "courses");

            updateData.image = {
                url: imageUpload.secure_url,
                public_id: imageUpload.public_id
            };

        } catch (uploadError) {
            console.error("❌ Image upload failed:", uploadError);
            return res.status(500).json({
                success: false,
                error: "Failed to upload image",
                details: uploadError.message
            });
        }
    }

    if (req.files?.video?.[0]) {
        try {
            if (existingCourse.video?.public_id) {
                try {
                    await deleteFromCloudinary(existingCourse.video.public_id);
                } catch (deleteError) {
                    console.error("Failed to delete old video:", deleteError);
                }
            }

            const videoUpload = await uploadToCloudinary(req.files.video[0].buffer, req.files.video[0].mimetype, "courses");

            updateData.video = {
                url: videoUpload.secure_url,
                public_id: videoUpload.public_id
            };
        } catch (uploadError) {
            return res.status(500).json({ success: false, error: "Failed to upload video", details: uploadError.message });
        }
    }

    const updatedCourse = await prisma.course.update({ where: { id }, data: updateData });

    res.status(200).json({ success: true, message: "Course updated successfully", data: updatedCourse, });
});

export const deleteCourse = catchAsync(async (req, res) => {
    const { id } = req.params;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) return res.status(400).json({ success: false, error: "Invalid course ID format" });
    const course = await prisma.course.findUnique({ where: { id } });

    if (!course) return res.status(404).json({ success: false, error: "Course not found" });

    const deletePromises = [];

    if (course.image?.public_id) deletePromises.push(deleteFromCloudinary(course.image.public_id));
    if (course.video?.public_id) deletePromises.push(deleteFromCloudinary(course.video.public_id));

    await Promise.all(deletePromises);
    await prisma.course.delete({ where: { id } });

    res.status(200).json({ success: true, message: "Course deleted successfully", data: null });
});

export const getCourseById = catchAsync(async (req, res) => {
    const { id } = req.params;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) return res.status(400).json({ success: false, error: "Invalid course ID format" });

    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) return res.status(404).json({ success: false, error: "Course not found" });

    res.status(200).json({ success: true, message: "Course fetched successfully", data: course });
});

export const getCourses = catchAsync(async (req, res) => {
    const courses = await prisma.course.findMany({ orderBy: { createdAt: 'desc' } });
    if (!courses || courses.length === 0) return res.status(404).json({ success: false, error: "No courses found" });

    res.status(200).json({ success: true, message: "Courses fetched successfully", count: courses.length, data: courses });
});