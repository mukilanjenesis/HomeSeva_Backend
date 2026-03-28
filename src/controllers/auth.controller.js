const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { verifyRefreshToken, generateAccessToken } = require('../config/jwt');


// ==========================
// ✅ REGISTER
// ==========================
exports.registerUser = asyncHandler(async (req, res) => {
    const result = await authService.registerUser(req.body);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: result
    });
});


// ==========================
// ✅ LOGIN
// ==========================
exports.loginUser = asyncHandler(async (req, res) => {
    const result = await authService.loginUser(req.body);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: result
    });
});


// ==========================
// ✅ SEND OTP
// ==========================
exports.sendOTP = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const result = await authService.sendOTP(email);

    res.status(200).json({
        success: true,
        message: result.message
    });
});


// ==========================
// ✅ VERIFY OTP
// ==========================
exports.verifyOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;

    const result = await authService.verifyOTP(email, otp);

    res.status(200).json({
        success: true,
        message: result.message,
        resetToken: result.resetToken
    });
});


// ==========================
// ✅ RESET PASSWORD
// ==========================
exports.resetPassword = asyncHandler(async (req, res) => {
    const { newPassword } = req.body;

    const authHeader = req.headers.authorization;

    // 🔥 Proper validation (missing in your code)
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Authorization token missing or invalid", 401);
    }

    const token = authHeader.split(" ")[1];

    const result = await authService.resetPassword(token, newPassword);

    res.status(200).json({
        success: true,
        message: result.message
    });
});


// ==========================
// ✅ REFRESH TOKEN
// ==========================
exports.refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        throw new AppError("Refresh token required", 400);
    }

    let decoded;

    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch {
        throw new AppError("Invalid or expired refresh token", 401);
    }

    const newAccessToken = generateAccessToken({
        id: decoded.id,
        role: decoded.role
    });

    res.status(200).json({
        success: true,
        message: "New access token generated",
        accessToken: newAccessToken
    });
});