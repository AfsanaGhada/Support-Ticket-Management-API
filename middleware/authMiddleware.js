const jwt = require("jsonwebtoken");

exports.authenticate = (req, res, next) => {
    console.log("Middleware running");

    const authHeader = req.headers.authorization;

    console.log("Authorization header:", authHeader);

    if (!authHeader) {
        return res.status(401).json({ message: "No header" });
    }

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Wrong format" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded:", decoded);

        req.user = decoded;
        next();
    } catch (err) {
        console.log("JWT error:", err.message);
        return res.status(401).json({ message: "Invalid token" });
    }
};