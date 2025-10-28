
// GET ALL
import successResponse from "../utils/success.response.js";
import catchAsync from "../utils/catch.async.js";

export const getAllService = (Model, name = "Resources") => catchAsync(async (req, res, next) => {
    const docs = await Model.find();

    successResponse({
        res,
        code: 200,
        succeeded: true,
        message: docs.length === 0 ? `No data found for ${name}` : `${name} fetched successfully!`,
        data: docs,
    });
});