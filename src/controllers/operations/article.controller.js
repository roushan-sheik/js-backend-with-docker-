import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";
import { uploadToCloudinary } from "../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../services/delete_cloudinary.service.js";

export const createArticle = catchAsync(async (req, res) => {
  const userId = req.user.id;
  let { title, content, excerpt, category, tags, status } = req.body;

  if (typeof tags === "string") {
    try {
      tags = JSON.parse(tags);
    } catch {
      tags = [tags];
    }
  }

  if (!Array.isArray(tags)) {
    tags = [];
  }

  let thumbnailUrl = null;

  if (req.file) {
    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "articles"
    );
    thumbnailUrl = uploadResult.secure_url;
  }

  const author = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: {
        select: {
          givenName: true,
          surname: true,
        },
      },
    },
  });

  if (!author) {
    throw new ApiError("Author not found", StatusCodes.NOT_FOUND);
  }

  const authorName = author.profile
    ? `${author.profile.givenName} ${author.profile.surname}`
    : author.userName;

  const article = await prisma.article.create({
    data: {
      title,
      content,
      excerpt,
      category,
      tags,
      status: status || "PUBLISHED",
      thumbnail: thumbnailUrl,
      authorId: userId,
      authorName,
      views: 0,
      likes: 0,
    },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Article created successfully",
    data: article,
  });
});

// ==========================================
// GET ALL ARTICLES (PUBLIC - WITH FILTERS)
// ==========================================
export const getAllArticles = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    search,
    sortBy = "createdAt",
    order = "desc",
    status = "PUBLISHED",
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  // Build where clause
  const where = {
    status: status === "all" ? undefined : status,
    isDeleted: false,
  };

  // Add category filter
  if (category && category !== "All") {
    where.category = category;
  }

  // Add search filter
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { content: { contains: search, mode: "insensitive" } },
      { excerpt: { contains: search, mode: "insensitive" } },
    ];
  }

  // Get total count
  const total = await prisma.article.count({ where });

  // Get articles
  const articles = await prisma.article.findMany({
    where,
    skip,
    take,
    orderBy: { [sortBy]: order },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Articles retrieved successfully",
    data: {
      articles,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// ==========================================
// GET ARTICLE BY ID
// ==========================================
export const getArticleById = catchAsync(async (req, res) => {
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  if (!article) {
    throw new ApiError("Article not found", StatusCodes.NOT_FOUND);
  }

  // Increment views
  await prisma.article.update({
    where: { id },
    data: { views: { increment: 1 } },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Article retrieved successfully",
    data: article,
  });
});

// ==========================================
// GET ARTICLES BY CATEGORY
// ==========================================
export const getArticlesByCategory = catchAsync(async (req, res) => {
  const { category } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {
    category,
    status: "PUBLISHED",
    isDeleted: false,
  };

  const total = await prisma.article.count({ where });

  const articles = await prisma.article.findMany({
    where,
    skip,
    take,
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: `Articles in ${category} category retrieved successfully`,
    data: {
      articles,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// ==========================================
// UPDATE ARTICLE
// ==========================================
export const updateArticle = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  let { title, content, excerpt, category, tags, status } = req.body;

  if (typeof tags === "string") {
    try {
      tags = JSON.parse(tags);
    } catch {
      tags = [tags];
    }
  }

  if (!Array.isArray(tags)) {
    tags = [];
  }

  const existingArticle = await prisma.article.findUnique({
    where: { id },
  });

  if (!existingArticle) {
    throw new ApiError("Article not found", StatusCodes.NOT_FOUND);
  }

  const isAdmin = req.user.roles.some((role) =>
    ["ADMIN", "SUPER_ADMIN"].includes(role)
  );

  if (existingArticle.authorId !== userId && !isAdmin) {
    throw new ApiError(
      "You are not authorized to update this article",
      StatusCodes.FORBIDDEN
    );
  }

  let thumbnailUrl = existingArticle.thumbnail;

  // Upload new thumbnail if provided
  if (req.file) {
    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "articles"
    );
    thumbnailUrl = uploadResult.secure_url;
  }

  const updatedArticle = await prisma.article.update({
    where: { id },
    data: {
      title,
      content,
      excerpt,
      category,
      tags,
      status,
      thumbnail: thumbnailUrl,
    },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Article updated successfully",
    data: updatedArticle,
  });
});

export const deleteArticle = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: { id },
  });

  if (!article) {
    throw new ApiError("Article not found", StatusCodes.NOT_FOUND);
  }

  const isAdmin = req.user.roles.some((role) =>
    ["ADMIN", "SUPER_ADMIN"].includes(role)
  );

  if (article.authorId !== userId && !isAdmin) {
    throw new ApiError(
      "You are not authorized to delete this article",
      StatusCodes.FORBIDDEN
    );
  }

  if (article.thumbnail) {
    try {
      await deleteFromCloudinary(article.thumbnail, next);
    } catch (err) {
      console.error("Cloudinary delete failed:", err.message);
    }
  }
  await prisma.article.delete({
    where: { id },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Article deleted successfully",
    data: null,
  });
});

export const likeArticle = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: { id },
  });

  if (!article) {
    throw new ApiError("Article not found", StatusCodes.NOT_FOUND);
  }

  // Check if already liked
  const existingLike = await prisma.articleLike.findUnique({
    where: {
      userId_articleId: {
        userId,
        articleId: id,
      },
    },
  });

  if (existingLike) {
    // Unlike
    await prisma.articleLike.delete({
      where: {
        userId_articleId: {
          userId,
          articleId: id,
        },
      },
    });

    await prisma.article.update({
      where: { id },
      data: { likes: { decrement: 1 } },
    });

    successResponse({
      res,
      code: StatusCodes.OK,
      success: true,
      message: "Article unliked successfully",
      data: { liked: false },
    });
  } else {
    // Like
    await prisma.articleLike.create({
      data: {
        userId,
        articleId: id,
      },
    });

    await prisma.article.update({
      where: { id },
      data: { likes: { increment: 1 } },
    });

    successResponse({
      res,
      code: StatusCodes.OK,
      success: true,
      message: "Article liked successfully",
      data: { liked: true },
    });
  }
});

// ==========================================
// GET USER'S ARTICLES
// ==========================================
export const getMyArticles = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10, status } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {
    authorId: userId,
    isDeleted: false,
  };

  if (status) {
    where.status = status;
  }

  const total = await prisma.article.count({ where });

  const articles = await prisma.article.findMany({
    where,
    skip,
    take,
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "My articles retrieved successfully",
    data: {
      articles,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// ==========================================
// GET POPULAR ARTICLES
// ==========================================
export const getPopularArticles = catchAsync(async (req, res) => {
  const { limit = 6 } = req.query;

  const articles = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      isDeleted: false,
    },
    take: parseInt(limit),
    orderBy: [{ views: "desc" }, { likes: "desc" }, { createdAt: "desc" }],
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Popular articles retrieved successfully",
    data: articles,
  });
});

// ==========================================
// GET FEATURED ARTICLES
// ==========================================
export const getFeaturedArticles = catchAsync(async (req, res) => {
  const { limit = 3 } = req.query;

  const articles = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      isFeatured: true,
      isDeleted: false,
    },
    take: parseInt(limit),
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          userName: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Featured articles retrieved successfully",
    data: articles,
  });
});

// ==========================================
// TOGGLE FEATURED STATUS (ADMIN ONLY)
// ==========================================
export const toggleFeatured = catchAsync(async (req, res) => {
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: { id },
  });

  if (!article) {
    throw new ApiError("Article not found", StatusCodes.NOT_FOUND);
  }

  const updatedArticle = await prisma.article.update({
    where: { id },
    data: {
      isFeatured: !article.isFeatured,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: `Article ${updatedArticle.isFeatured ? "featured" : "unfeatured"} successfully`,
    data: updatedArticle,
  });
});

// ==========================================
// GET ARTICLE STATISTICS (ADMIN)
// ==========================================
export const getArticleStats = catchAsync(async (req, res) => {
  const totalArticles = await prisma.article.count({
    where: { isDeleted: false },
  });

  const publishedArticles = await prisma.article.count({
    where: { status: "PUBLISHED", isDeleted: false },
  });

  const draftArticles = await prisma.article.count({
    where: { status: "DRAFT", isDeleted: false },
  });

  const totalViews = await prisma.article.aggregate({
    _sum: { views: true },
    where: { isDeleted: false },
  });

  const totalLikes = await prisma.article.aggregate({
    _sum: { likes: true },
    where: { isDeleted: false },
  });

  const categoryCounts = await prisma.article.groupBy({
    by: ["category"],
    _count: { id: true },
    where: { isDeleted: false },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Article statistics retrieved successfully",
    data: {
      totalArticles,
      publishedArticles,
      draftArticles,
      totalViews: totalViews._sum.views || 0,
      totalLikes: totalLikes._sum.likes || 0,
      categoryCounts,
    },
  });
});
