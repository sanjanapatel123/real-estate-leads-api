import { ApiError } from "../utils/ApiError.js";
import { normalizeCanadianPhone } from "../utils/phone.util.js";
import type { CreateLeadInput } from "../validators/lead.validator.js";
import * as leadRepository from "../repositories/lead.repository.js";
import type { LeadQueryInput } from "../validators/lead-query.validator.js";
import { UpdateLeadInput } from "../validators/update-lead.validator.js";
import { ALLOWED_TRANSITIONS } from "../constants/lead-transitions.js";

export const getAllLeads = async (filters: LeadQueryInput) => {
  return leadRepository.findAllLeads(filters);
};

export const createLead = async (input: CreateLeadInput) => {
  const phone = normalizeCanadianPhone(input.phone);

  const duplicate = await leadRepository.findDuplicateLead(input.name, phone);

  if (duplicate) {
    throw new ApiError(409, "Lead already exists");
  }

  try {
    return await leadRepository.createLead({
      ...input,
      phone,
    });
  } catch (error: unknown) {
    // Handles concurrent duplicate submissions.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new ApiError(409, "Lead already exists");
    }

    throw error;
  }
};

export const getLeadById = async (id: string) => {
  const lead = await leadRepository.findLeadById(id);

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  return lead;
};


export const updateLead = async (
  id: string,
  input: UpdateLeadInput
) => {
  const updatedLead = await leadRepository.updateLead(
    id,
    input.status,
    input.note,
    (currentStatus) => {
      if (
        input.status &&
        !ALLOWED_TRANSITIONS[currentStatus].includes(input.status)
      ) {
        throw new ApiError(
          400,
          `Cannot change status from ${currentStatus} to ${input.status}`
        );
      }
    }
  );

  if (!updatedLead) {
    throw new ApiError(404, "Lead not found");
  }

  return updatedLead;
};
