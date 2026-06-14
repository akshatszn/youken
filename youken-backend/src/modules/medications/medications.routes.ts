import { Router } from "express";
import { reconcileMedications } from "./reconcile.controller";
import { detectInteractions, getInteractionCount } from "./interactions.service";

const router = Router();

router.post("/reconcile", reconcileMedications);

// Quick interaction check endpoint
router.post("/check-interactions", (req, res) => {
  const { medications } = req.body;
  if (!Array.isArray(medications)) {
    return res.status(400).json({ error: "medications array required" });
  }
  const interactions = detectInteractions(medications);
  return res.json({
    success: true,
    count: interactions.length,
    interactions,
    databaseSize: getInteractionCount(),
  });
});

export default router;
