const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
    try {

        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token not provided."
            });
        }

        const isTokenBlacklisted =
            await tokenBlacklistModel.findOne({ token });

        if (isTokenBlacklisted) {
            return res.status(401).json({
                success: false,
                message: "Token is invalid."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        return next();
    } catch (err) {
        console.error("AUTH ERROR:", err);

        return res.status(401).json({
            success: false,
            message: "Invalid token."
        });
    }
}

module.exports = { authUser };