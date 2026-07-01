import jwt from "jsonwebtoken";
import { redisClient } from "../index.js";
import { generateCsrfToken, revokeCsrfToken } from "./csrfMiddleware.js";

export const generateTokens = async (userId, res) => {
  const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "1m",
  });

  const refreshToken = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  await redisClient.set(`refresh-token:${userId}`, refreshToken, {
    EX: 7 * 24 * 60 * 60, // 7 days
  });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 1 * 60 * 1000, // 15 min
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  const csrfToken = await generateCsrfToken(userId, res);

  return {
    accessToken,
    refreshToken,
    csrfToken
  };
};

export const verifyRefreshToken = async (refreshToken) => {
  const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

  const storedRefreshToken = await redisClient.get(
    `refresh-token:${decoded.userId}`,
  );

  if (!storedRefreshToken) {
    throw new Error("Session expired");
  }

  if (storedRefreshToken !== refreshToken) {
    throw new Error("Invalid refresh token");
  }

  return decoded;
};


export const generateAccessToken = (userId, res) => {
  const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "1m",
  });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 1 * 60 * 1000,
  });

  return accessToken;
};


export const revokeRefreshToken = async (userId) => {
  await redisClient.del(`refresh-token:${userId}`)
  await revokeCsrfToken(userId)
}