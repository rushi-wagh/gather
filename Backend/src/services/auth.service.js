import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72;
const BCRYPT_ROUNDS = 12;

export class AuthenticationError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "AuthenticationError";
    this.statusCode = statusCode;
  }
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function toPublicUser(user) {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function isDuplicateEmailError(error) {
  return error && error.code === 11000 && error.keyPattern?.email;
}

export function createAuthService({ userRepository, jwtSecret }) {
  if (!userRepository || typeof userRepository.findByEmail !== "function" ||
      typeof userRepository.create !== "function") {
    throw new TypeError("An auth user repository is required");
  }
  if (typeof jwtSecret !== "string" || Buffer.byteLength(jwtSecret) < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes");
  }

  return {
    async register({ name, email, password } = {}) {
      const normalizedEmail = normalizeEmail(email);
      const normalizedName = typeof name === "string" ? name.trim() : "";

      if (!normalizedName || normalizedName.length > 100 ||
          normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail) ||
          typeof password !== "string" ||
          password.length < PASSWORD_MIN_LENGTH ||
          Buffer.byteLength(password) > PASSWORD_MAX_BYTES) {
        throw new AuthenticationError("Valid name, email, and password are required", 400);
      }

      if (await userRepository.findByEmail(normalizedEmail)) {
        throw new AuthenticationError("An account with this email already exists", 409);
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      let user;
      try {
        user = await userRepository.create({
          name: normalizedName,
          email: normalizedEmail,
          passwordHash,
          role: "user",
        });
      } catch (error) {
        if (isDuplicateEmailError(error)) {
          throw new AuthenticationError("An account with this email already exists", 409);
        }
        throw error;
      }

      return { user: toPublicUser(user) };
    },

    async login({ email, password } = {}) {
      const normalizedEmail = normalizeEmail(email);
      if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail) ||
          typeof password !== "string" || !password ||
          Buffer.byteLength(password) > PASSWORD_MAX_BYTES) {
        throw new AuthenticationError("Valid email and password are required", 400);
      }

      const user = await userRepository.findByEmail(normalizedEmail);
      if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new AuthenticationError("Invalid email or password", 401);
      }

      const token = jwt.sign({
        sub: String(user._id),
        role: user.role,
      }, jwtSecret, {
        algorithm: "HS256",
        expiresIn: "1h",
      });

      return { token, user: toPublicUser(user) };
    },
  };
}
