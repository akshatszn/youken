import { Router } from "express";
import { createAccessRequest, getAccessRequests } from "./access.controller";

const router = Router();

// POST /api/access-requests — submit from landing page
router.post("/", createAccessRequest);

// GET /api/access-requests — internal admin view
router.get("/", getAccessRequests);

export default router;
