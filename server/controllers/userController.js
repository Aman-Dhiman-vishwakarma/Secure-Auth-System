import sanitize from "mongo-sanitize";
import TryCatch from "../middlewares/tryCatch.js";
import { loginSchema, registerSchema } from "../config/zod.js";
import { redisClient } from "../index.js";
import { User } from "../models/userModel.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import sendMail from "../config/sendMail.js";
import { success } from "zod";
import {
  generateLoginOtpTemplate,
  verifyEmailTemplate,
} from "../config/htmlTemplatea.js";
import {
  generateAccessToken,
  generateTokens,
  revokeRefreshToken,
  verifyRefreshToken,
} from "../config/generateToken.js";
import { generateCsrfToken } from "../config/csrfMiddleware.js";


export const registerUser = TryCatch(async (req, res) => {
  const sanetizedBody = sanitize(req.body);
  const validetion = registerSchema.safeParse(sanetizedBody);

  if (!validetion.success) {
    const errors = validetion.error.issues.map((issue) => ({
      field: issue.path[0],
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  const { name, email, password } = validetion.data;

  const rateLimitKey = `register-rate-limit:${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({
      success: false,
      message: "To Many Request, try again later",
    });
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "User already exists",
    });
  }

  const hashPassword = await bcrypt.hash(password, 10);
  const verifyToken = crypto.randomBytes(32).toString("hex");
  const verifyKey = `verify:${verifyToken}`;

  const dataToStore = JSON.stringify({
    name,
    email,
    password: hashPassword,
  });

  await redisClient.set(verifyKey, dataToStore, { EX: 300 });
  const subject = "Verify Your Email for Account Creation";
  const html = verifyEmailTemplate(verifyToken);

  await sendMail({ email, subject, html });
  await redisClient.set(rateLimitKey, "true", { EX: 60 });

  res.status(200).json({
    success: true,
    message:
      "If your email is valid, a verification link has been send. It will expire in 5 minutes",
  });
});

export const verifyUser = TryCatch(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Verification token is required",
    });
  }

  const userData = await redisClient.get(`verify:${token}`);

  if (!userData) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  const parsedUser = JSON.parse(userData);

  const existingUser = await User.findOne({
    email: parsedUser.email,
  });

  if (existingUser) {
    await redisClient.del(`verify:${token}`);

    return res.status(409).json({
      success: false,
      message: "User already exists",
    });
  }

  const user = await User.create(parsedUser);

  await redisClient.del(`verify:${token}`);

  const userResponse = user.toObject();
  delete userResponse.password;

  return res.status(201).json({
    success: true,
    message: "Account verified successfully! Your account has been created",
    user: userResponse,
  });
});

export const loginUser = TryCatch(async (req, res) => {
  const sanetizedBody = sanitize(req.body);
  const validetion = loginSchema.safeParse(sanetizedBody);

  if (!validetion.success) {
    const errors = validetion.error.issues.map((issue) => ({
      field: issue.path[0],
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  const { email, password } = validetion.data;

  const rateLimitKey = `login-rate-limit:${req.ip}:${email}`;

  const isLimited = await redisClient.get(rateLimitKey);

  if (isLimited) {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please wait 1 minute.",
    });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  const otp = crypto.randomInt(100000, 1000000).toString();

  await redisClient.set(`login-otp:${email}`, otp, {
    EX: 300, // 5 min
  });

  const subject = "Login OTP";
  const html = generateLoginOtpTemplate(otp);

  await sendMail({ email, subject, html });

  await redisClient.set(rateLimitKey, "true", {
    EX: 60, // 1 min
  });

  return res.status(200).json({
    success: true,
    message: "OTP sent successfully, It will be valid for 5 minutes",
  });
});

export const verifyOtp = TryCatch(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({
      success: false,
      message: "Please Provide all Detail",
    });
  }

  const otpkey = `login-otp:${email}`;
  const otpString = await redisClient.get(otpkey);

  if (!otpString) {
    return res.status(400).json({
      success: false,
      message: "Otp Expeired",
    });
  }

  const storedOtp = JSON.parse(otpString);
  if (storedOtp != otp) {
    return res.status(400).json({
      success: false,
      message: "Invalid Otp",
    });
  }

  await redisClient.del(otpkey);

  const user = await User.findOne({ email }).select("-password");

  const { accessToken, refreshToken } = await generateTokens(user._id, res);

  return res.status(200).json({
    success: true,
    message: `Welcome ${user.name}`,
    user,
  });
});

export const myProfile = TryCatch(async (req, res) => {
  const user = req.user;

  res.json(user);
});

export const refreshToken = TryCatch(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "Refresh token required",
    });
  }

  const decoded = await verifyRefreshToken(refreshToken);

  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "Invalid Refresh token",
    });
  }
  const accessToken = generateAccessToken(decoded.userId, res);

  return res.status(200).json({
    success: true,
    message: "Token Refeshed",
  });
});

export const logoutUser = TryCatch(async (req, res) => {
  const userId = req.user._id;

  await revokeRefreshToken(userId);

  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.clearCookie("csrfToken");

  await redisClient.del(`user:${userId}`);

  res.json({success:true, message:"Logged Out Successfull"})
});

export const refreshCSRF = TryCatch(async (req, res)=>{
  const userId = req.user._id;

  const newCSRFToken = await generateCsrfToken(userId, res);

  res.status(200).json({message:"csrf Token refreshed successfully", csrfToken:newCSRFToken})
})

export const adminController = async (req, res) => {
  res.json({
    message: "Hello Admin"
  })
}