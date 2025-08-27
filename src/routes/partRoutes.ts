import { Router } from "express";
import { PartController } from "../controllers/partController";

const router = Router();
const partController = new PartController();

// Register new part (RAW or ASSEMBLED)
router.post("/", (req, res) => partController.createPart(req, res));

// Add stock (raw or assembled)
router.put("/:partId", (req, res) => partController.addStock(req, res));

export default router;
