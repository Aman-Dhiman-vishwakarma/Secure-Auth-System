import crypto from "node:crypto";
import { redisClient } from "../index.js";

export const generateCsrfToken = async (userId, res) => {
  if (!userId) {
    throw new Error("User id is required");
  }

  const csrfToken = crypto.randomBytes(32).toString("hex");

  const redisKey = `csrf:${userId}`;

  await redisClient.set(redisKey, csrfToken, {
    EX: 60 * 60, // 1 Hour
  });

  res.cookie("csrfToken", csrfToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 1000,
  });

  return csrfToken;
};

export const verifyCsrfToken = async (req, res, next) => {
  try {
    // Safe methods par CSRF check ki zarurat nahi hoti
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
      return next();
    }

    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. User not found.",
      });
    }

    // Different ways frontend token bhej sakta hai
    const csrfToken =
      req.headers["x-csrf-token"] ||
      req.headers["csrf-token"] ||
      req.get("X-CSRF-Token");

    if (!csrfToken) {
      return res.status(403).json({
        success: false,
        message: "CSRF token is required.",
        code:"CSRF_TOKEN_MISSING"
      });
    }

    const storedToken = await redisClient.get(`csrf:${userId}`);

    if (!storedToken) {
      return res.status(403).json({
        success: false,
        message: "CSRF token not found or expired.",
        code:"CSRF_TOKEN_EXPIRED"
      });
    }

    // Timing attack safe comparison
    const isValid =
      storedToken.length === csrfToken.length &&
      crypto.timingSafeEqual(Buffer.from(storedToken), Buffer.from(csrfToken));

    if (!isValid) {
      return res.status(403).json({
        success: false,
        message: "Invalid CSRF token.",
        code:"CSRF_TOKEN_INVALID"
      });
    }

    next();
  } catch (error) {
    next(error);
    return res.status(500).json({
        success: false,
        message: "Invalid CSRF token.",
        code:"CSRF_VERIFICATION_ERROR"
      });
  }
};


export const revokeCsrfToken = async (userId) => {
  if (!userId) {
    throw new Error("User id is required");
  }

  const redisKey = `csrf:${userId}`;

  await redisClient.del(redisKey);
};


export const refreshCsrfToken = async (userId, res) => {
  if (!userId) {
    throw new Error("User id is required");
  }

  await revokeCsrfToken(userId);

  return await generateCsrfToken(userId, res);

  
};