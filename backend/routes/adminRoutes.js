import express from "express";
import {
    getDashboardStats,
    getPendingNGOs,
    updateNGOStatus,
    getAllUsers,
    getAllTransactions,
    getReports,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply protect and authorize middleware to all admin routes
router.use(protect, authorize("admin"));

router.get("/stats", getDashboardStats);
router.get("/ngos/pending", getPendingNGOs);
router.put("/ngos/:id/status", updateNGOStatus);
router.get("/users", getAllUsers);
router.get("/transactions", getAllTransactions);
router.get("/reports", getReports);

export default router;
