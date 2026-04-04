import pool from "../config/db.js";

// @desc    Get all notifications for a user
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
    try {
        const [notifications] = await pool.query(
            "SELECT * FROM Notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
            [req.user.id]
        );
        res.json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
    try {
        await pool.query(
            "UPDATE Notifications SET is_read = TRUE WHERE id = ? AND user_id = ?",
            [req.params.id, req.user.id]
        );
        res.json({ message: "Notification marked as read" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
export const markAllRead = async (req, res) => {
    try {
        await pool.query(
            "UPDATE Notifications SET is_read = TRUE WHERE user_id = ?",
            [req.user.id]
        );
        res.json({ message: "All notifications marked as read" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// Helper function to create notification (not an API)
export const createNotification = async (user_id, title, message) => {
    try {
        await pool.query(
            "INSERT INTO Notifications (user_id, title, message) VALUES (?, ?, ?)",
            [user_id, title, message]
        );
    } catch (error) {
        console.error("Failed to create notification:", error);
    }
};
