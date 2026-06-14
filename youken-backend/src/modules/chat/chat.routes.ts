import { Router } from "express";
import { chat, quickAnalysis } from "./chat.controller";

const router = Router();
router.post("/", chat);
router.post("/quick-analysis", quickAnalysis);
export default router;
