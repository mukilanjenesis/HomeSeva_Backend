// repositories/user.repository.js

const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');


// 🔍 Find user by email (minimal)
exports.findByEmail = async (email) => {
    try {
        return await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true
            }
        });
    } catch (error) {
        throw new AppError("Database error while fetching user", 500);
    }
};


// 🔍 Find user WITH role (for login)
exports.findUserWithRole = async (email) => {
    try {
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                email: true,
                password: true,
                isActive: true,
                role: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        if (!user) return null;

        return user;

    } catch (error) {
        throw new AppError("Database error while fetching user", 500);
    }
};


// ➕ Create user
exports.createUser = async (data) => {
    try {
        return await prisma.user.create({
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: {
                    select: { name: true }
                }
            }
        });
    } catch (error) {
        if (error.code === 'P2002') {
            throw new AppError("User already exists", 409);
        }

        throw new AppError("Database error while creating user", 500);
    }
};


// 🔍 Find role by name
exports.findRoleByName = async (name) => {
    try {
        return await prisma.role.findUnique({
            where: { name }
        });
    } catch (error) {
        throw new AppError("Database error while fetching role", 500);
    }
};







// repositories/user.repository.js

exports.saveOTP = async (email, hashedOTP, expiry) => {
    return await prisma.user.update({
        where: { email },
        data: {
            otpCode: hashedOTP,
            otpExpiry: expiry,
            otpAttempts: 0
        }
    });
};

exports.findByEmailWithOTP = async (email) => {
    return await prisma.user.findUnique({
        where: { email }
    });
};

exports.incrementOtpAttempts = async (userId) => {
    return await prisma.user.update({
        where: { id: userId },
        data: {
            otpAttempts: { increment: 1 }
        }
    });
};

exports.clearOTP = async (userId) => {
    return await prisma.user.update({
        where: { id: userId },
        data: {
            otpCode: null,
            otpExpiry: null,
            otpAttempts: 0
        }
    });
};


exports.updatePassword = async (userId, password) => {
    return await prisma.user.update({
        where: { id: userId },
        data: { password }
    });
};