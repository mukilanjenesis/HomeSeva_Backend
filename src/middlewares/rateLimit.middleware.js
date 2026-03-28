const rateLimit = require('express-rate-limit');


// ==========================
// 🔐 LOGIN LIMITER (STRICT)
// ==========================
exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: "Too many login attempts. Try again later."
    }
});


// ==========================
// 📩 OTP LIMITER (MEDIUM)
// ==========================
exports.otpLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 3,
    message: {
        success: false,
        message: "Too many OTP requests. Try again later."
    }
});


// ==========================
// 🔓 GENERAL LIMITER (LOOSE)
// ==========================
exports.generalLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 20
});