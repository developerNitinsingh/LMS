import jwt from "jsonwebtoken";
export const authMiddleware = (req, res, next) => {
    const token = req.cookies?.token;
    // const authorization = req.headers.authorization;
    // const bearerToken =
    //   authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;
    // const token = cookieToken ?? bearerToken;
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        return res.status(500).json({ message: "JWT secret is not configured" });
    }
    try {
        const decoded = jwt.verify(token, secret);
        if (typeof decoded === "string" || typeof decoded.userId !== "string") {
            return res.status(401).json({ message: "Unauthorized" });
        }
        req.user = decoded.userId;
        next();
    }
    catch {
        return res.status(401).json({ message: "Unauthorized" });
    }
};
