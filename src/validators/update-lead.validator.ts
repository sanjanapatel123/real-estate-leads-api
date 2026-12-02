import { z } from "zod";
import { LEAD_STATUSES } from "../constants/lead.constants.js";

export const updateLeadSchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),

    note: z.string().trim().min(1).max(2000).optional(),
  })
  .strict()
  .refine((data) => data.status !== undefined || data.note !== undefined, {
    message: "At least one field (status or note) is required",
  });

export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
