import { Router } from "express";
import multer from "multer";
import { processDocument } from "../modules/ingestion/ingestion.service";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
  },
});

router.post("/", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    const { patientId } = req.body;
    const result = await processDocument(req.file, patientId);

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
