import { z } from "zod";

export const createArticleSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, "Title must be at least 3 characters")
      .max(200, "Title cannot exceed 200 characters"),
    content: z
      .string()
      .min(100, "Content must be at least 100 characters")
      .max(50000, "Content cannot exceed 50000 characters"),
    excerpt: z
      .string()
      .max(500, "Excerpt cannot exceed 500 characters")
      .optional(),
    category: z.string(),
    tags: z.any(),
    status: z
      .enum(["DRAFT", "PUBLISHED", "ARCHIVED"])
      .optional()
      .default("PUBLISHED"),
  }),
});

export const updateArticleSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, "Title must be at least 3 characters")
      .max(200, "Title cannot exceed 200 characters")
      .optional(),
    content: z
      .string()
      .min(100, "Content must be at least 100 characters")
      .max(50000, "Content cannot exceed 50000 characters")
      .optional(),
    excerpt: z
      .string()
      .max(500, "Excerpt cannot exceed 500 characters")
      .optional(),
    category: z.string().optional(),
    tags: z.any(),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  }),
});

export const getArticlesQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).optional().default(1),
    limit: z.coerce.number().min(1).max(100).optional().default(10),
    category: z.string().optional(),
    search: z.string().optional(),
    sortBy: z
      .enum(["createdAt", "updatedAt", "views", "likes", "title"])
      .optional()
      .default("createdAt"),
    order: z.enum(["asc", "desc"]).optional().default("desc"),
    status: z
      .enum(["DRAFT", "PUBLISHED", "ARCHIVED", "all"])
      .optional()
      .default("PUBLISHED"),
  }),
});
