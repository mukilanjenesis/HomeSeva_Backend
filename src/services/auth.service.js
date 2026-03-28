// services/auth.service.js

const userRepo = require('../repositories/user.repository');

const { hashPassword, comparePassword } = require('../utils/hash');
const { generateAccessToken, generateRefreshToken } = require('../config/jwt');

const { generateOTP, hashOTP } = require('../utils/otp');
const { generateResetToken, verifyResetToken } = require('../config/jwt');

const AppError = require('../utils/AppError');
const sendEmail = require("../utils/sendEmail");

// ==========================
// ✅ REGISTER
// ==========================
exports.registerUser = async (data) => {
    let { name, email, phone, password } = data;

    name = name.trim();
    email = email.toLowerCase().trim();
    phone = phone.trim();

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
        throw new AppError("User already exists", 409);
    }

    const role = await userRepo.findRoleByName("CUSTOMER");
    if (!role) {
        throw new AppError("Default role not found", 500);
    }

    const hashedPassword = await hashPassword(password);

    const user = await userRepo.createUser({
        name,
        email,
        phone,
        password: hashedPassword,
        roleId: role.id
    });

    const userRole = user.role?.name;
    if (!userRole) {
        throw new AppError("User role missing", 500);
    }

    const payload = {
        id: user.id.toString(),
        role: userRole
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
        userId: user.id.toString(),
        accessToken,
        refreshToken
    };
};



// ==========================
// ✅ LOGIN
// ==========================
exports.loginUser = async (data) => {
    let { email, password } = data;

    email = email.toLowerCase().trim();

    const user = await userRepo.findUserWithRole(email);

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
        throw new AppError("Invalid email or password", 401);
    }

    if (!user.isActive) {
        throw new AppError("Account is inactive", 403);
    }

    const userRole = user.role?.name;
    if (!userRole) {
        throw new AppError("User role missing", 500);
    }

    const payload = {
        id: user.id.toString(),
        role: userRole
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            role: userRole
        }
    };
};



// ==========================
// ✅ SEND OTP
// ==========================


exports.sendOTP = async (email) => {

    email = email.toLowerCase().trim();

    const user = await userRepo.findByEmail(email);

    if (!user) {
        return { message: "If email exists, OTP sent" };
    }

    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);

    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    await userRepo.saveOTP(email, hashedOTP, expiry);

    // 🔥 THIS IS THE MISSING PART
    await sendEmail(
        email,
        "Your OTP Code",
        `Your OTP is ${otp}`
    );

    return { message: "OTP sent successfully" };
};

// ==========================
// ✅ VERIFY OTP 
// ==========================


exports.verifyOTP = async (email, otp) => {
    email = email.toLowerCase().trim();

    const user = await userRepo.findByEmailWithOTP(email);

    if (!user) {
        throw new AppError("Invalid request", 400);
    }

    // 🔹 Expiry check
    if (!user.otpExpiry || user.otpExpiry < new Date()) {
        throw new AppError("OTP expired", 400);
    }

    // 🔹 Attempt limit
    if (user.otpAttempts >= 5) {
        throw new AppError("Too many attempts", 429);
    }

    const hashedOTP = hashOTP(otp);

    if (hashedOTP !== user.otpCode) {
        await userRepo.incrementOtpAttempts(user.id);
        throw new AppError("Invalid OTP", 400);
    }

    // ✅ OTP verified → generate RESET TOKEN (short lived)
    const resetToken = generateResetToken({
        userId: user.id
    });

    // OPTIONAL: clear OTP after success
    await userRepo.clearOTP(user.id);

    return {
        message: "OTP verified successfully",
        resetToken
    };
};




exports.resetPassword = async (token, newPassword) => {
    if (!token) {
        throw new AppError("Unauthorized", 401);
    }

    let decoded;

    try {
        decoded = verifyResetToken(token); // ✅ FIXED
    } catch (err) {
        throw new AppError("Invalid or expired token", 401);
    }

    const userId = decoded.userId;

    const hashedPassword = await hashPassword(newPassword);

    await userRepo.updatePassword(userId, hashedPassword);

    return { message: "Password reset successful" };
};


