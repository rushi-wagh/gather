import jwt from "jsonwebtoken";

export function createAuthMiddleware(jwtSecret) {
  return function authenticateToken(req, res, next) {
    const authorization = req.get("authorization");
    const match = typeof authorization === "string"
      ? /^Bearer\s+(\S+)$/i.exec(authorization)
      : null;

    if (!match) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      req.auth = jwt.verify(match[1], jwtSecret, { algorithms: ["HS256"] });
      return next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({ message: "Invalid or expired token" });
      }
      return next(error);
    }
  };
}
