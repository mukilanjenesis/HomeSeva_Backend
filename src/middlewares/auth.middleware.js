const { verifyAccessToken } = require('../config/jwt');
const AppError = require('../utils/AppError');


// ✅ 1. AUTHENTICATION (check token)
exports.protect = (req, res, next) => {
    try {
        let token;

        // 🔥 Get token from header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        // ❌ No token
        if (!token) {
            throw new AppError("Not authorized. No token provided", 401);
        }

        // ✅ Verify token
        const decoded = verifyAccessToken(token);

        // Attach user info to request
        req.user = decoded;

        next();

    } catch (error) {
        next(error);
    }
};



// ✅ 2. ROLE-BASED AUTHORIZATION
exports.authorize = (...roles) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError("User not authenticated", 401);
            }

            // Check role
            if (!roles.includes(req.user.role)) {
                throw new AppError("Access denied. Insufficient permissions", 403);
            }

            next();

        } catch (error) {
            next(error);
        }
    };
};


exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError("User not authenticated", 401);
            }

            const userRole = req.user.role.toLowerCase(); // 🔥 FIX
            const allowedRoles = roles.map(r => r.toLowerCase());

            console.log("USER ROLE:", userRole);

            if (!allowedRoles.includes(userRole)) {
                throw new AppError("Access denied. Insufficient permissions", 403);
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};