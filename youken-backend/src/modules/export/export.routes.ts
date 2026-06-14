import { Router } from "express";
import { exportSessionReport } from "./export.controller";

const router = Router();
router.get("/session/:id", exportSessionReport);
export default router;
