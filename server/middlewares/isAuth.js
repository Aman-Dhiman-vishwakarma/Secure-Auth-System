import jwt from "jsonwebtoken";
import { redisClient } from "../index.js";
import { User } from "../models/userModel.js";


export const isAuth = async (req, res, next) => {
  try {
    const accessToken = req.cookies.accessToken;

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        accessToken,
        process.env.ACCESS_TOKEN_SECRET
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
      });
    }

    if (!decoded?.userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
    }

    const redisKey = `user:${decoded.userId}`;

    const cachedUser = await redisClient.get(redisKey);

    if (cachedUser) {
      req.user = JSON.parse(cachedUser);
      return next();
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await redisClient.set(
      redisKey,
      JSON.stringify(user),
      {
        EX: 60 * 60, // 1 hour
      }
    );

    req.user = user;

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const authorizedAdmin = async (req, res, next) => {
  const user = req.user;

  if (user.role !== "admin") {
    return res.status(403).json({
      success: false,
      code: "AUTH_INSUFFICIENT_ROLE",
      message: "You are not allowed for this activity.",
    });
  }

  next();
};