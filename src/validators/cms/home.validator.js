import z from "zod";

export const homeHeroValidator = z.object({
    id: z.string().optional(),
    title: z
        .string()
        .min(1, "Title cannot be empty")
        .max(300, "Title must be at most 300 characters")
        .transform(val => val.trim()),
    subtitle: z
        .string()
        .max(500, "Subtitle must be at most 500 characters")
        .transform(val => val?.trim())
        .nullable()
        .optional(),
    features: z
        .array(
            z
                .string()
                .max(500, "Each feature must be at most 500 characters")
                .transform(val => val.trim())
        )
        .nullable()
        .optional(),
    ctas: z
        .array(
            z.object({
                text: z
                    .string()
                    .min(1, "CTA text cannot be empty")
                    .max(50, "CTA text must be at most 50 characters")
                    .transform(val => val.trim()),
                url: z
                    .string()
                    .url("Must be a valid URL")
                    .max(500, "URL must be at most 500 characters"),
                variant: z
                    .enum(["primary", "secondary", "outline"], {
                        errorMap: () => ({message: "Variant must be 'primary', 'secondary', or 'outline'"}),
                    })
                    .optional(),
            })
        )
        .nullable()
        .optional(),
    rating: z
        .number()
        .min(0, "Rating cannot be less than 0")
        .max(5, "Rating cannot exceed 5")
        .transform(val => Number(val.toFixed(1))),
    totalRatings: z
        .number()
        .int("Total ratings must be an integer")
        .min(0, "Total ratings cannot be negative")
        .nullable()
        .optional(),
    ratingSource: z
        .string()
        .max(100, "Rating source must be at most 100 characters")
        .transform(val => val?.trim())
        .nullable()
        .optional(),
    backgroundImage: z
        .string()
        .url("Background image URL must be valid")
        .max(1000, "Background image URL must be at most 1000 characters")
        .nullable()
        .optional(),
    backgroundAlt: z
        .string()
        .max(255, "Alt text must be at most 255 characters")
        .transform(val => val?.trim())
        .nullable()
        .optional(),
    seoTitle: z
        .string()
        .max(255, "SEO title must be at most 255 characters")
        .transform(val => val?.trim())
        .nullable()
        .optional(),
    seoDescription: z
        .string()
        .max(500, "SEO description must be at most 500 characters")
        .transform(val => val?.trim())
        .nullable()
        .optional(),
});