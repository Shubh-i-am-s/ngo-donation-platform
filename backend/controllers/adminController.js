import pool from "../config/db.js";
import { createNotification } from "./notificationController.js";

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
    try {
        const [[{ totalUsers }]] = await pool.query("SELECT COUNT(*) as totalUsers FROM Users");
        const [[{ totalNGOs }]] = await pool.query("SELECT COUNT(*) as totalNGOs FROM NGOs");
        const [[{ totalDonations }]] = await pool.query("SELECT COUNT(*) as totalDonations FROM Donations");
        const [[{ totalTransactions }]] = await pool.query("SELECT SUM(amount) as totalTransactions FROM Payments WHERE payment_status = 'completed'");

        res.json({
            totalUsers,
            totalNGOs,
            totalDonations,
            totalTransactions: totalTransactions || 0,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get All Pending NGOs for Verification
// @route   GET /api/admin/ngos/pending
// @access  Private/Admin
export const getPendingNGOs = async (req, res) => {
    try {
        const [ngos] = await pool.query(
            "SELECT n.*, u.name as contact_name, u.email as contact_email FROM NGOs n JOIN Users u ON n.user_id = u.id WHERE n.status = 'pending'"
        );

        res.json(ngos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Approve or Reject NGO
// @route   PUT /api/admin/ngos/:id/status
// @access  Private/Admin
export const updateNGOStatus = async (req, res) => {
    const { status } = req.body; // 'approved' or 'rejected'
    const ngo_id = req.params.id;

    try {
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const [result] = await pool.query(
            "UPDATE NGOs SET status = ? WHERE id = ?",
            [status, ngo_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "NGO not found" });
        }

        // Notify the NGO user
        const [[ngo]] = await pool.query("SELECT user_id, ngo_name FROM NGOs WHERE id = ?", [ngo_id]);
        if (ngo) {
            const title = status === 'approved' ? "NGO Approved!" : "NGO Application Update";
            const message = status === 'approved' 
                ? `Congratulations! ${ngo.ngo_name} has been approved and is now visible to donors.`
                : `We regret to inform you that your NGO application for ${ngo.ngo_name} was not approved.`;
            await createNotification(ngo.user_id, title, message);
        }

        res.json({ message: `NGO ${status} successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get All Users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query(
            "SELECT id, name, email, role, created_at FROM Users ORDER BY created_at DESC"
        );

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get All Transactions
// @route   GET /api/admin/transactions
// @access  Private/Admin
export const getAllTransactions = async (req, res) => {
    try {
        const [transactions] = await pool.query(
            `SELECT p.id, p.amount, p.transaction_id, p.payment_status, p.created_at, 
              u.name as donor_name, n.ngo_name 
       FROM Payments p
       JOIN Users u ON p.donor_id = u.id
       JOIN NGOs n ON p.ngo_id = n.id
       ORDER BY p.created_at DESC`
        );

        res.json(transactions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get Detailed Platform Reports
// @route   GET /api/admin/reports
// @access  Private/Admin
export const getReports = async (req, res) => {
    try {
        // 1. Donations by Type
        const [donationTypes] = await pool.query(
            "SELECT donation_type, COUNT(*) as count FROM Donations GROUP BY donation_type"
        );

        // 2. Recent Monthly Growth (last 6 months)
        const [monthlyDonations] = await pool.query(
            `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count, SUM(amount) as total_amount 
             FROM (
                SELECT created_at, NULL as amount FROM Donations WHERE donation_type = 'item'
                UNION ALL
                SELECT created_at, amount FROM Payments WHERE payment_status = 'completed'
             ) as combined
             GROUP BY month ORDER BY month DESC LIMIT 6`
        );

        // 3. Top NGOs by Funds Received
        const [topNGOs] = await pool.query(
            `SELECT n.ngo_name, SUM(p.amount) as total_received 
             FROM Payments p 
             JOIN NGOs n ON p.ngo_id = n.id 
             WHERE p.payment_status = 'completed' 
             GROUP BY n.id ORDER BY total_received DESC LIMIT 5`
        );

        res.json({
            donationTypes,
            monthlyDonations,
            topNGOs
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};
