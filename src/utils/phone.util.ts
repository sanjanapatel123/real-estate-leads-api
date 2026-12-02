import { parsePhoneNumberFromString } from "libphonenumber-js";
import { ApiError } from "./ApiError.js";

export const normalizeCanadianPhone = (phone: string): string => {
  const parsed = parsePhoneNumberFromString(phone, "CA");

  if (!parsed || parsed.country !== "CA" || !parsed.isValid()) {
    throw new ApiError(400, "Invalid Canadian phone number");
  }

  return parsed.number;
};
