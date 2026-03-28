const serviceService = require('../services/service.service');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');


// ==========================
// ✅ CREATE SERVICE
// ==========================
const BASE_URL = process.env.BASE_URL || "http://192.168.1.8:3000";

// CREATE
exports.createService = asyncHandler(async (req, res) => {
    const { serviceName, status } = req.body;

    if (!serviceName) {
        throw new AppError("Service name is required", 400);
    }

    const icon = req.file ? req.file.filename : null;

    const result = await serviceService.createService({
        serviceName,
        icon,
        status
    });

    // 🔥 attach full URL
    if (result.icon) {
        result.icon = `${BASE_URL}/uploads/services/${result.icon}`;
    }

    res.status(201).json({
        success: true,
        message: "Service created successfully",
        data: result
    });
});


// ==========================
// ✅ GET ALL SERVICES
// ==========================
exports.getServices = asyncHandler(async (req, res) => {
    const result = await serviceService.getAllServices();

    const updated = result.map(service => ({
        ...service,
        icon: service.icon
            ? `${BASE_URL}/uploads/services/${service.icon}`
            : null
    }));

    res.status(200).json({
        success: true,
        count: updated.length,
        data: updated
    });
});

// ==========================
// ✅ GET SINGLE SERVICE
// ==========================
exports.getServiceById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const service = await serviceService.getServiceById(Number(id));

    if (!service) {
        throw new AppError("Service not found", 404);
    }

    res.status(200).json({
        success: true,
        data: service
    });
});


// ==========================
// ✅ UPDATE SERVICE
// ==========================
const fs = require("fs");
const path = require("path");

exports.updateService = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const existing = await serviceService.getServiceById(Number(id));

    if (!existing) {
        throw new AppError("Service not found", 404);
    }

    let updateData = { ...req.body };

    // 🔥 if new image uploaded
    if (req.file) {
        updateData.icon = req.file.filename;

        // 🔥 delete old image
        if (existing.icon) {
            const oldPath = path.join(
                __dirname,
                "../uploads/services",
                existing.icon
            );

            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }
    }

    const updated = await serviceService.updateService(
        Number(id),
        updateData
    );

    if (updated.icon) {
        updated.icon = `${BASE_URL}/uploads/services/${updated.icon}`;
    }

    res.status(200).json({
        success: true,
        message: "Service updated successfully",
        data: updated
    });
});


// ==========================
// ✅ DELETE SERVICE
// ==========================
exports.deleteService = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const existing = await serviceService.getServiceById(Number(id));

    if (!existing) {
        throw new AppError("Service not found", 404);
    }

    // 🔥 delete image file
    if (existing.icon) {
        const filePath = path.join(
            __dirname,
            "../uploads/services",
            existing.icon
        );

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }

    await serviceService.deleteService(Number(id));

    res.status(200).json({
        success: true,
        message: "Service deleted successfully"
    });
});