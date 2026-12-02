import type { Request, Response, NextFunction } from "express";
import { createLeadSchema } from "../validators/lead.validator.js";
import * as leadService from "../services/lead.service.js";
import { leadQuerySchema } from "../validators/lead-query.validator.js";
import { leadIdSchema } from "../validators/lead-id.validator.js";
import { updateLeadSchema } from "../validators/update-lead.validator.js";

export const createLead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = createLeadSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const lead = await leadService.createLead(validation.data);

    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllLeads = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = leadQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await leadService.getAllLeads(validation.data);

    return res.status(200).json({
      success: true,
      message: "Leads fetched successfully",
      data: result.leads,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};


export const getLeadById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = leadIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const lead = await leadService.getLeadById(validation.data.id);

    return res.status(200).json({
      success: true,
      message: "Lead fetched successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};


export const updateLead = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const idValidation = leadIdSchema.safeParse(req.params);

    if (!idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    const bodyValidation = updateLeadSchema.safeParse(req.body);

    if (!bodyValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: bodyValidation.error.flatten().fieldErrors,
      });
    }

    const lead = await leadService.updateLead(
      idValidation.data.id,
      bodyValidation.data
    );

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};
