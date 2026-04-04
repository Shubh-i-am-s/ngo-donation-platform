import pool from "../config/db.js";

// @desc    Register NGO (Requires Admin Approval)
// @route   POST /api/ngo/register
// @access  Private/NGO
export const registerNGO = async (req, res) => {
    const { ngo_name, description, location, latitude, longitude } = req.body;
    const user_id = req.user.id;

    try {
        const [existingNGO] = await pool.query(
            "SELECT id FROM NGOs WHERE user_id = ?",
            [user_id]
        );

        if (existingNGO.length > 0) {
            return res.status(400).json({ message: "NGO profile already exists" });
        }

        const [result] = await pool.query(
            "INSERT INTO NGOs (user_id, ngo_name, description, location, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)",
            [user_id, ngo_name, description, location, latitude, longitude]
        );

        res.status(201).json({ message: "NGO registered, awaiting admin approval" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Update NGO Profile
// @route   PUT /api/ngo/profile
// @access  Private/NGO
export const updateNGOProfile = async (req, res) => {
    const { ngo_name, description, location, latitude, longitude } = req.body;
    const user_id = req.user.id;

    try {
        const [result] = await pool.query(
            "UPDATE NGOs SET ngo_name = ?, description = ?, location = ?, latitude = ?, longitude = ? WHERE user_id = ?",
            [ngo_name, description, location, latitude, longitude, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "NGO not found" });
        }

        res.json({ message: "NGO profile updated" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Add NGO Need
// @route   POST /api/ngo/needs
// @access  Private/NGO
export const addNGONeed = async (req, res) => {
    const { need_title, description } = req.body;
    const user_id = req.user.id;

    try {
        const [ngo] = await pool.query("SELECT id FROM NGOs WHERE user_id = ?", [
            user_id,
        ]);

        if (ngo.length === 0) {
            return res.status(404).json({ message: "NGO not found" });
        }

        const ngo_id = ngo[0].id;

        await pool.query(
            "INSERT INTO NGO_Needs (ngo_id, need_title, description) VALUES (?, ?, ?)",
            [ngo_id, need_title, description]
        );

        res.status(201).json({ message: "Need added successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get NGO Needs
// @route   GET /api/ngo/:id/needs
// @access  Public
export const getNGONeeds = async (req, res) => {
    const ngo_id = req.params.id;

    try {
        const [needs] = await pool.query(
            "SELECT id, need_title, description, created_at FROM NGO_Needs WHERE ngo_id = ?",
            [ngo_id]
        );

        res.json(needs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get Donations Received
// @route   GET /api/ngo/donations
// @access  Private/NGO
export const getDonationsReceived = async (req, res) => {
    const user_id = req.user.id;

    try {
        const [ngo] = await pool.query("SELECT id FROM NGOs WHERE user_id = ?", [
            user_id,
        ]);

        if (ngo.length === 0) {
            return res.status(404).json({ message: "NGO not found" });
        }

        const ngo_id = ngo[0].id;

        // Get Item Donations
        const [itemDonations] = await pool.query(
            `SELECT d.id, d.donation_type, d.item_name, d.quantity, d.description, d.created_at, u.name as donor_name, u.email as donor_email 
       FROM Donations d 
       JOIN Users u ON d.donor_id = u.id 
       WHERE d.ngo_id = ? AND d.donation_type = 'item'
       ORDER BY d.created_at DESC`,
            [ngo_id]
        );

        // Get Monetary Donations
        const [moneyDonations] = await pool.query(
            `SELECT p.id, p.amount, p.transaction_id, p.payment_status, p.created_at, u.name as donor_name, u.email as donor_email 
       FROM Payments p 
       JOIN Users u ON p.donor_id = u.id 
       WHERE p.ngo_id = ? 
       ORDER BY p.created_at DESC`,
            [ngo_id]
        );

        res.json({ itemDonations, moneyDonations });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get All Approved NGOs
// @route   GET /api/ngo/approved
// @access  Public
export const getAllApprovedNGOs = async (req, res) => {
    try {
        const [ngos] = await pool.query(
            `SELECT n.id, n.ngo_name, n.description, n.location, n.latitude, n.longitude, n.status, u.name as contact_name, u.email as contact_email 
       FROM NGOs n 
       JOIN Users u ON n.user_id = u.id
       WHERE n.status = 'approved'`
        );

        const [needs] = await pool.query("SELECT * FROM NGO_Needs");

        const ngosWithNeeds = ngos.map(ngo => ({
            ...ngo,
            needs: needs.filter(need => need.ngo_id === ngo.id)
        }));

        res.json(ngosWithNeeds);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get NGO By ID
// @route   GET /api/ngo/:id
// @access  Public
export const getNGOById = async (req, res) => {
    try {
        const [ngo] = await pool.query(
            `SELECT n.id, n.ngo_name, n.description, n.location, n.latitude, n.longitude, n.status, u.name as contact_name, u.email as contact_email 
       FROM NGOs n 
       JOIN Users u ON n.user_id = u.id 
       WHERE n.id = ?`,
            [req.params.id]
        );

        if (ngo.length === 0) {
            return res.status(404).json({ message: "NGO not found or not approved" });
        }

        res.json(ngo[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get Current NGO Profile
// @route   GET /api/ngo/profile
// @access  Private/NGO
export const getNGOProfile = async (req, res) => {
    try {
        const [ngo] = await pool.query("SELECT * FROM NGOs WHERE user_id = ?", [req.user.id]);
        if (ngo.length === 0) {
            return res.json({ ngo_name: "", description: "", location: "", latitude: null, longitude: null }); // Return empty for new NGOs
        }
        res.json(ngo[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get Current NGO Needs
// @route   GET /api/ngo/my-needs
// @access  Private/NGO
export const getMyNeeds = async (req, res) => {
    try {
        const [ngo] = await pool.query("SELECT id FROM NGOs WHERE user_id = ?", [req.user.id]);
        if (ngo.length === 0) {
            return res.json([]);
        }
        const [needs] = await pool.query(
            "SELECT id, need_title, description, created_at FROM NGO_Needs WHERE ngo_id = ? ORDER BY created_at DESC",
            [ngo[0].id]
        );
        res.json(needs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Update Donation Status (Accept/Reject)
// @route   PUT /api/ngo/donations/:id/status
// @access  Private/NGO
export const updateDonationStatus = async (req, res) => {
    const { status } = req.body; // 'received' or 'rejected'
    const donation_id = req.params.id;
    const user_id = req.user.id;

    try {
        if (!["received", "rejected"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        // Verify NGO owns this donation
        const [ngo] = await pool.query("SELECT id, ngo_name FROM NGOs WHERE user_id = ?", [user_id]);
        if (ngo.length === 0) return res.status(404).json({ message: "NGO not found" });

        const [donation] = await pool.query(
            "SELECT donor_id, item_name FROM Donations WHERE id = ? AND ngo_id = ?",
            [donation_id, ngo[0].id]
        );

        if (donation.length === 0) {
            return res.status(404).json({ message: "Donation not found" });
        }

        await pool.query(
            "UPDATE Donations SET status = ? WHERE id = ?",
            [status, donation_id]
        );

        // Notify donor
        const { createNotification } = await import("./notificationController.js");
        const title = status === 'received' ? "Donation Received!" : "Donation Update";
        const message = status === 'received' 
            ? `Your donation of ${donation[0].item_name} has been received by ${ngo[0].ngo_name}. Thank you!`
            : `Your donation of ${donation[0].item_name} could not be accepted by ${ngo[0].ngo_name} at this time.`;
        
        await createNotification(donation[0].donor_id, title, message);

        res.json({ message: `Donation ${status} successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};
