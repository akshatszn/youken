import { Router } from "express";
import { getAllSessions, getSession, deleteSession } from "./sessions.controller";

const router = Router();
router.get("/", getAllSessions);
router.get("/:id", getSession);
router.delete("/:id", deleteSession);
export default router;
