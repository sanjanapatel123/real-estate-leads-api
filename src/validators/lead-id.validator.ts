import { z } from "zod";

export const leadIdSchema = z.object({
  id: z.string().uuid("Invalid lead ID"),
});
