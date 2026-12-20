
import genToken from "../config/token.js";
import User from "../models/user.model.js";

// Google Authentication
export const googleAuth = async (req, res) => {
    try {
        const { name, email } = req.body;

        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                name,
                email
            });
        }

        const token = await genToken(user._id);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite:
                process.env.NODE_ENV === "production"
                    ? "none"
                    : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json(user);

    } catch (error) {
        console.error("Google auth error:", error);
        return res.status(500).json({
            message: `Google auth error: ${error.message}`
        });
    }
};


// Get Current Logged-in User
export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        console.error("Current user error:", error);
        return res.status(500).json({
            message: `Failed to get current user: ${error.message}`
        });
    }
};


// Logout
export const logOut = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite:
                process.env.NODE_ENV === "production"
                    ? "none"
                    : "lax"
        });

        return res.status(200).json({
            message: "Logout Successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({
            message: `Logout error: ${error.message}`
        });
    }
};
