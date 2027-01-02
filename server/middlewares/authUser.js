const jwt = require('jsonwebtoken')
const Users = require("../models/Users");

const authUser = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        if (typeof token !== "string" || !token) {
            return res.status(401).json({ error: "Authentication required" })
        }

        let payload = jwt.verify(token, process.env.JWT_SECRET);
        if (!payload) {
            return res.status(401).json({ message: "Invalid or expired authentication token" });
        }

        const user = await Users.findById(payload.id).select("_id role firstname lastname photo");

        if (!user) {
            return res.status(401).json({ message: "Invalid or expired authentication token" });
        }

        req.user = {
            id: user._id.toString(),
            firstname: user.firstname,
            lastname: user.lastname,
            photo: user.photo,
            role: user.role,
        };

        return next();

    } catch (error) {
        res.status(error.status || 401).json({ error: error.message || "authorization failed" })
    }
}

module.exports = authUser