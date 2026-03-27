import pool from "../config/db.js";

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
