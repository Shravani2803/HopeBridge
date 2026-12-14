const jwt = require("jsonwebtoken");
const User = require("../models/user");
const protect = async (req, res, next) => {
    const match = req.headers.authorization?.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
        return res.status(401).json({ message: "Missing or invalid Authorization header" });
    }
    let decoded;
    try {
        decoded = jwt.verify(match[1], process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
    const userId =
        typeof decoded === "object" && decoded !== null ? decoded.id : null;
    if (!userId) {
        return res.status(401).json({ message: "Invalid token payload" });
    }
    try {
        req.user = await User.findById(userId).select("-password");
        if (!req.user) {
            return res.status(401).json({ message: "User not found" });
        }
        return next();
    } catch (error) {
        return next(error);
    }
};
const authorize = (...roles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Not authorized to access this route" });
    }
    return next();
};
module.exports = { protect, authorize };