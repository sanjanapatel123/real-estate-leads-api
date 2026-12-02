import { Router } from "express";
import {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
} from "../controllers/lead.controller.js";

const router = Router();

router.get("/", getAllLeads);
router.get("/:id", getLeadById);
router.post("/", createLead);
router.patch("/:id", updateLead);

export default router;
