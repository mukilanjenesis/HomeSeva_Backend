const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');


// ==========================
// ✅ CREATE SERVICE
// ==========================
exports.createService = async (data) => {
    try {
        return await prisma.service.create({
            data,
            select: {
                id: true,
                serviceName: true,
                icon: true,
                status: true,
                createdAt: true
            }
        });
    } catch (error) {
        throw new AppError("Database error while creating service", 500);
    }
};


// ==========================
// ✅ GET ALL SERVICES
// ==========================
exports.getAllServices = async (filters = {}) => {
    try {
        const { status } = filters;

        return await prisma.service.findMany({
            where: {
                ...(status && { status })
            },
            orderBy: {
                createdAt: 'desc'
            },
            select: {
                id: true,
                serviceName: true,
                icon: true,
                status: true,
                createdAt: true
            }
        });
    } catch (error) {
        throw new AppError("Database error while fetching services", 500);
    }
};


// ==========================
// ✅ FIND BY NAME (IMPORTANT)
// ==========================
exports.findByName = async (serviceName) => {
    try {
        return await prisma.service.findFirst({
            where: { serviceName }
        });
    } catch (error) {
        throw new AppError("Database error while checking service name", 500);
    }
};


// ==========================
// ✅ GET SERVICE BY ID
// ==========================
exports.getServiceById = async (id) => {
    try {
        return await prisma.service.findUnique({
            where: { id },
            select: {
                id: true,
                serviceName: true,
                icon: true,
                status: true,
                createdAt: true
            }
        });
    } catch (error) {
        throw new AppError("Database error while fetching service", 500);
    }
};


// ==========================
// ✅ UPDATE SERVICE
// ==========================
exports.updateService = async (id, data) => {
    try {
        return await prisma.service.update({
            where: { id },
            data,
            select: {
                id: true,
                serviceName: true,
                icon: true,
                status: true,
                createdAt: true
            }
        });
    } catch (error) {
        throw new AppError("Database error while updating service", 500);
    }
};


// ==========================
// ✅ DELETE SERVICE
// ==========================
exports.deleteService = async (id) => {
    try {
        return await prisma.service.delete({
            where: { id }
        });
    } catch (error) {
        throw new AppError("Database error while deleting service", 500);
    }
};