const serviceRepo = require('../repositories/service.repository');
const AppError = require('../utils/AppError');


// ==========================
// ✅ CREATE SERVICE
// ==========================
exports.createService = async (data) => {
    let { serviceName, icon, status } = data;

    // 🔥 Validation
    if (!serviceName || serviceName.trim() === "") {
        throw new AppError("Service name is required", 400);
    }

    // 🔥 Normalize (avoid duplicates like Cleaning vs cleaning)
    serviceName = serviceName.trim().toLowerCase();

    // 🔥 Check duplicate
    const existing = await serviceRepo.findByName(serviceName);
    if (existing) {
        throw new AppError("Service already exists", 409);
    }

    return await serviceRepo.createService({
        serviceName,
        icon,
        status
    });
};


// ==========================
// ✅ GET ALL SERVICES
// ==========================
exports.getAllServices = async () => {
    const services = await serviceRepo.getAllServices();

    if (!services || services.length === 0) {
        throw new AppError("No services found", 404);
    }

    return services;
};


// ==========================
// ✅ GET SERVICE BY ID
// ==========================
exports.getServiceById = async (id) => {
    if (!id || isNaN(id)) {
        throw new AppError("Invalid service ID", 400);
    }

    const service = await serviceRepo.getServiceById(id);

    if (!service) {
        throw new AppError("Service not found", 404);
    }

    return service;
};


// ==========================
// ✅ UPDATE SERVICE
// ==========================
exports.updateService = async (id, data) => {
    if (!id || isNaN(id)) {
        throw new AppError("Invalid service ID", 400);
    }

    const existing = await serviceRepo.getServiceById(id);
    if (!existing) {
        throw new AppError("Service not found", 404);
    }

    // 🔥 If name updating → normalize + duplicate check
    if (data.serviceName) {
        const normalizedName = data.serviceName.trim().toLowerCase();

        const duplicate = await serviceRepo.findByName(normalizedName);

        if (duplicate && duplicate.id !== id) {
            throw new AppError("Service name already exists", 409);
        }

        data.serviceName = normalizedName;
    }

    return await serviceRepo.updateService(id, data);
};


// ==========================
// ✅ DELETE SERVICE
// ==========================
exports.deleteService = async (id) => {
    if (!id || isNaN(id)) {
        throw new AppError("Invalid service ID", 400);
    }

    const existing = await serviceRepo.getServiceById(id);
    if (!existing) {
        throw new AppError("Service not found", 404);
    }

    return await serviceRepo.deleteService(id);
};