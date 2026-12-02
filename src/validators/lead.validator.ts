import { z } from "zod";
import { LEAD_SOURCES } from "../constants/lead.constants.js";

export const createLeadSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    phone: z.string().trim().min(7).max(30),

    email: z
      .union([z.string().trim().email().max(255), z.literal("")])
      .optional(),

    source: z.enum(LEAD_SOURCES),

    budget: z.coerce.number().nonnegative().max(999999999999.99).optional(),

    looking_for: z.string().trim().max(2000).optional(),
  })
  .strict();

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
