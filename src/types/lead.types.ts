import type { LEAD_STATUSES } from "../constants/lead.constants.js";

export type LeadStatus = (typeof LEAD_STATUSES)[number];
