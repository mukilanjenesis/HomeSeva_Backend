// middlewares/validate.middleware.js

// ✅ REGEX
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[6-9]\d{9}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

// ✅ REGISTER VALIDATION
const validateRegister = (req, res, next) => {
    try {
        let { name, email, phone, password } = req.body;

        // 🔹 Normalize
        name = name?.trim();
        email = email?.toLowerCase().trim();
        phone = phone?.trim();
        password = password?.trim();

        // 🔹 Required
        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // 🔹 Name
        if (name.length < 3 || name.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Name must be 3–50 characters"
            });
        }

        if (!/^[a-zA-Z\s]+$/.test(name)) {
            return res.status(400).json({
                success: false,
                message: "Name must contain only letters"
            });
        }

        // 🔹 Email
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format"
            });
        }

        // 🔹 Phone
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number (10 digits, starts 6-9)"
            });
        }

        // 🔹 Password
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must have 8+ chars, uppercase, lowercase, number, special char"
            });
        }

        // 🔹 Attach cleaned data
        req.body = { name, email, phone, password };

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Validation error"
        });
    }
};


// ✅ LOGIN VALIDATION
const validateLogin = (req, res, next) => {
    try {
        let { email, password } = req.body;

        email = email?.toLowerCase().trim();
        password = password?.trim();

        // 🔹 Required
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // 🔹 Email format
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format"
            });
        }

        // 🔹 Basic password check
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Invalid password"
            });
        }

        req.body = { email, password };

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Validation error"
        });
    }
};



const validateSendOTP = (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            success: false,
            message: "Email is required"
        });
    }

    // basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format"
        });
    }

    next();
};

const validateVerifyOTP = (req, res, next) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({
            success: false,
            message: "Email and OTP are required"
        });
    }

    // email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format"
        });
    }

    // OTP format (6 digits only)
    if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({
            success: false,
            message: "OTP must be a 6-digit number"
        });
    }

    next();
};


const validateResetPassword = (req, res, next) => {
    const { newPassword } = req.body;

    if (!newPassword) {
        return res.status(400).json({
            success: false,
            message: "New password is required"
        });
    }

    // strong password rule
    const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(newPassword)) {
        return res.status(400).json({
            success: false,
            message:
                "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
        });
    }

    next();
};


// ==========================
// ✅ SERVICE VALIDATION
// ==========================
const validateService = (req, res, next) => {
    try {
        let { serviceName, icon, status } = req.body;

        // 🔹 Normalize
        serviceName = serviceName?.trim();
        icon = icon?.trim();
        status = status?.toLowerCase().trim();

        // 🔹 Required
        if (!serviceName) {
            return res.status(400).json({
                success: false,
                message: "Service name is required"
            });
        }

        // 🔹 Length check
        if (serviceName.length < 3 || serviceName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Service name must be 3–50 characters"
            });
        }

        // 🔹 Only letters + space (optional strict rule)
        if (!/^[a-zA-Z\s]+$/.test(serviceName)) {
            return res.status(400).json({
                success: false,
                message: "Service name must contain only letters"
            });
        }

        // 🔹 Status validation
        const allowedStatus = ["active", "inactive"];
        if (status && !allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be 'active' or 'inactive'"
            });
        }

        // 🔹 Attach cleaned data
        req.body = {
            serviceName,
            icon,
            status: status || "active"
        };

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Validation error"
        });
    }
};

module.exports = {
    validateRegister,
    validateLogin,
    validateSendOTP,
    validateVerifyOTP,
    validateResetPassword,
    validateService
};