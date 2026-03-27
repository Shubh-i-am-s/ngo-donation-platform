import express from "express";
import {
    donateMoney,
    donateItem,
    getDonorHistory,
} from "../controllers/donationController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("donor"));

router.post("/money", donateMoney);
router.post("/item", donateItem);
router.get("/history", getDonorHistory);

export default router;
