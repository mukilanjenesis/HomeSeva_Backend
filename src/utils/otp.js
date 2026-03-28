const crypto = require("crypto");

// 🔢 Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// 🔐 Hash OTP (NEVER store plain OTP in DB)
const hashOTP = (otp) => {
    return crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");
};

// 🧪 Compare OTP
const verifyOTP = (inputOTP, storedHashedOTP) => {
    const hashedInput = hashOTP(inputOTP);
    return hashedInput === storedHashedOTP;
};

module.exports = {
    generateOTP,
    hashOTP,
    verifyOTP
};