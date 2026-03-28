const jwt = require('jsonwebtoken');

// ==========================
// ❌ FAIL FAST (ALL REQUIRED)
// ==========================
if (
    !process.env.JWT_SECRET ||
    !process.env.JWT_REFRESH_SECRET ||
    !process.env.JWT_RESET_SECRET
) {
    throw new Error("JWT secrets are not defined in .env");
}

// ==========================
// 🔐 SECRETS
// ==========================
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const JWT_RESET_SECRET = process.env.JWT_RESET_SECRET;

// ==========================
// ⏱ EXPIRY (FROM ENV)
// ==========================
const ACCESS_TOKEN_EXPIRES = process.env.JWT_ACCESS_EXPIRE || "15m";
const REFRESH_TOKEN_EXPIRES = process.env.JWT_REFRESH_EXPIRE || "7d";
const RESET_TOKEN_EXPIRES = process.env.JWT_RESET_EXPIRE || "10m";


// ==========================
// ✅ GENERATE TOKENS
// ==========================
exports.generateAccessToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRES
    });
};

exports.generateRefreshToken = (payload) => {
    return jwt.sign(payload, JWT_REFRESH_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRES
    });
};

exports.generateResetToken = (payload) => {
    return jwt.sign(payload, JWT_RESET_SECRET, {
        expiresIn: RESET_TOKEN_EXPIRES
    });
};


// ==========================
// ✅ VERIFY TOKENS
// ==========================
exports.verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        throw new Error("Invalid or expired access token");
    }
};

exports.verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, JWT_REFRESH_SECRET);
    } catch {
        throw new Error("Invalid or expired refresh token");
    }
};

exports.verifyResetToken = (token) => {
    try {
        return jwt.verify(token, JWT_RESET_SECRET);
    } catch {
        throw new Error("Invalid or expired reset token");
    }
};