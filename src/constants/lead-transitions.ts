import type { LEAD_STATUSES } from "./lead.constants.js";

type LeadStatus = (typeof LEAD_STATUSES)[number];

export const ALLOWED_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  new: ["contacted", "closed_lost"],
  contacted: ["qualified", "closed_lost"],
  qualified: ["closed_won", "closed_lost"],
  closed_won: [],
  closed_lost: [],
};
