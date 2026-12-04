import type { z } from "zod";

type Frontmatter = {
  title: string;
  description?: string;
  order?: number;
  hidden?: boolean;
  hero?: {
    title?: string;
    tagline?: string;
    actions: {
      text: string;
      link: string;
      icon?: "right-arrow";
      variant?: "primary" | "secondary" | "minimal";
    }[];
  };
};
export const frontmatterSchema: z.ZodType<Frontmatter>;
