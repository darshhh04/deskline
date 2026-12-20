
import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  assignIncident
} from "../controllers/incidentController.js";

const router = express.Router();

router.post("/", protect, authorize("requester"), createIncident);

router.get("/", protect, getIncidents);

router.get("/:id", protect, getIncidentById);

router.patch(
  "/:id",
  protect,
  authorize("admin", "agent"),
  updateIncident
);

router.patch(
  "/:id/assign",
  protect,
  authorize("admin"),
  assignIncident
);

export default router;
