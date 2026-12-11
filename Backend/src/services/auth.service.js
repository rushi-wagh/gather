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

const normalizeEmail = (email) => (
  typeof email === "string" ? email.trim().toLowerCase() : ""
);

const toPublicUser = (user) => ({
  _id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const isDuplicateEmailError = (error) => (
  error && error.code === 11000 && error.keyPattern?.email
);

export const createAuthService = ({ userRepository, jwtSecret }) => {
  if (!userRepository || typeof userRepository.findByEmail !== "function" ||
      typeof userRepository.findById !== "function" ||
      typeof userRepository.create !== "function") {
    throw new TypeError("An auth user repository is required");
  }
  if (typeof jwtSecret !== "string" || Buffer.byteLength(jwtSecret) < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes");
  }

  return {
    getCurrentUser: async (userId) => {
      const user = await userRepository.findById(userId);
      if (!user) {
        throw new AuthenticationError("User not found", 401);
      }
      return { user: toPublicUser(user) };
    },

    register: async ({ name, email, password } = {}) => {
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
          password: passwordHash,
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

    login: async ({ email, password } = {}) => {
      const normalizedEmail = normalizeEmail(email);
      if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail) ||
          typeof password !== "string" || !password ||
          Buffer.byteLength(password) > PASSWORD_MAX_BYTES) {
        throw new AuthenticationError("Valid email and password are required", 400);
      }

      const user = await userRepository.findByEmail(normalizedEmail);
      if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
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
};
