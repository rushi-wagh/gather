import jwt from "jsonwebtoken";

export const createAuthMiddleware = (jwtSecret) => {
  return (req, res, next) => {
    const authorization = req.get("authorization");
    const match = typeof authorization === "string"
      ? /^Bearer\s+(\S+)$/i.exec(authorization)
      : null;
    const token = match ? match[1] : req.cookies?.token;

    if (typeof token !== "string" || !token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      req.auth = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
      return next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({ message: "Invalid or expired token" });
      }
      return next(error);
    }
  };
};

export const isLoggedIn = createAuthMiddleware(process.env.JWT_SECRET);

export const isAllowed = (...allowedRoles) => {
  const normalizedRoles = new Set(allowedRoles.map((role) => role.toLowerCase()));

  return (req, res, next) => {
    const role = req.auth?.role;
    if (typeof role !== "string" || !normalizedRoles.has(role.toLowerCase())) {
      return res.status(403).json({ message: "Admin access required" });
    }
    return next();
  };
};
