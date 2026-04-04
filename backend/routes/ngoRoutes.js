import express from "express";
import {
    registerNGO,
    updateNGOProfile,
    addNGONeed,
    getNGONeeds,
    getDonationsReceived,
    updateDonationStatus,
    getAllApprovedNGOs,
    getNGOProfile,
    getMyNeeds,
    getNGOById
} from "../controllers/ngoController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", protect, authorize("ngo"), registerNGO);
router.get("/profile", protect, authorize("ngo"), getNGOProfile);
router.put("/profile", protect, authorize("ngo"), updateNGOProfile);
router.get("/my-needs", protect, authorize("ngo"), getMyNeeds);
router.post("/needs", protect, authorize("ngo"), addNGONeed);
router.get("/donations", protect, authorize("ngo"), getDonationsReceived);
router.put("/donations/:id/status", protect, authorize("ngo"), updateDonationStatus);
router.get("/approved", getAllApprovedNGOs);

// Dynamic routes should be last
router.get("/:id/needs", getNGONeeds);
router.get("/:id", getNGOById);

export default router;
