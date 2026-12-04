import { z } from "zod";

export const frontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().optional(),
  full: z.boolean().optional(),
  index: z.boolean().optional(),
  order: z.number().optional(),
  hidden: z.boolean().optional(),
  pageType: z.string().optional(),
  elements: z.array(z.string()).optional(),
  hero: z
    .object({
      title: z.string().optional(),
      tagline: z.string().optional(),
      actions: z
        .array(
          z.object({
            text: z.string(),
            link: z.string(),
            icon: z.literal("right-arrow").optional(),
            variant: z.enum(["primary", "secondary", "minimal"]).optional(),
          }),
        )
        .default([]),
    })
    .optional(),
});
