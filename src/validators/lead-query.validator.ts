import { z } from "zod";
import { LEAD_SOURCES, LEAD_STATUSES } from "../constants/lead.constants.js";

export const leadQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  status: z.enum(LEAD_STATUSES).optional(),

  source: z.enum(LEAD_SOURCES).optional(),

  search: z.string().trim().max(150).optional(),

  sortBy: z.enum(["created_at", "updated_at", "name"]).default("created_at"),

  order: z.enum(["asc", "desc"]).default("desc"),
});

export type LeadQueryInput = z.infer<typeof leadQuerySchema>;
