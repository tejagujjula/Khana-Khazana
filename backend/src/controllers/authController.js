import jwt from "jsonwebtoken";
import { config } from "../config/index.js";
import { User } from "../models/user.model.js";

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function createToken(user) {
  if (!config.jwtSecret) {
    throw new Error("JWT_SECRET is not configured. Set it in your .env file.");
  }
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

function mongooseFieldErrors(err) {
  if (err.name !== "ValidationError" || !err.errors) return [];
  return Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
  }));
}

/**
 * POST /api/auth/signup — register; password is hashed in User model (bcrypt).
 */
export async function signup(req, res) {
  try {
    const { name, email, password } = req.body;

    const user = await User.create({
      name,
      email,
      password,
      role: "user",
    });

    res.status(201).json({
      message: "Account created successfully.",
      user: publicUser(user),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed.",
        errors: mongooseFieldErrors(err),
      });
    }

    console.error("signup error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * POST /api/auth/login — verify password (bcrypt.compare) and return JWT.
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    const valid =
      user && (await user.comparePassword(password));

    if (!valid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user);

    res.json({
      message: "Login successful.",
      token,
      user: publicUser(user),
    });
  } catch (err) {
    if (err.message?.includes("JWT_SECRET")) {
      console.error(err.message);
      return res.status(500).json({
        message: "Server authentication is not configured correctly.",
      });
    }

    console.error("login error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}
