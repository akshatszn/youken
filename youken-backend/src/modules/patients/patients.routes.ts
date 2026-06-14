import { Router } from "express";
import { createPatient, getPatients, getPatient, updatePatient, deletePatient } from "./patients.controller";

const router = Router();
router.get("/", getPatients);
router.post("/", createPatient);
router.get("/:id", getPatient);
router.put("/:id", updatePatient);
router.delete("/:id", deletePatient);
export default router;
