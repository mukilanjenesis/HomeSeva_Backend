const express = require('express');
const router = express.Router();

const serviceController = require('../controllers/service.controller');
const upload = require("../middlewares/upload.middleware");
// 🔥 Middleware
const { validateService } = require('../middlewares/validate.middleware');
const { protect, restrictTo } = require('../middlewares/auth.middleware');


/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Service management APIs
 */


/**
 * @swagger
 * /api/services:
 *   post:
 *     summary: Create a new service (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - serviceName
 *             properties:
 *               serviceName:
 *                 type: string
 *                 example: AC Service
 *               icon:
 *                 type: string
 *                 format: binary
 *               status:
 *                 type: string
 *                 example: active
 *     responses:
 *       201:
 *         description: Service created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post(
    "/",
    protect,
    restrictTo("admin"),
    upload.single("icon"),
    validateService,
    serviceController.createService
);

module.exports = router;

// ==========================
// ✅ GET ALL SERVICES
// ==========================
/**
 * @swagger
 * /api/services:
 *   get:
 *     summary: Get all services
 *     tags: [Services]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         example: active
 *     responses:
 *       200:
 *         description: List of services
 */
router.get('/', serviceController.getServices);


// ==========================
// ✅ GET SERVICE BY ID
// ==========================
/**
 * @swagger
 * /api/services/{id}:
 *   get:
 *     summary: Get service by ID
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Service details
 *       404:
 *         description: Not found
 */
router.get('/:id', serviceController.getServiceById);


// ==========================
// ✅ UPDATE SERVICE (ADMIN)
// ==========================
/**
 * @swagger
 * /api/services/{id}:
 *   put:
 *     summary: Update service (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id',
    protect,
    restrictTo("admin"),
    validateService,
    serviceController.updateService
);


// ==========================
// ✅ DELETE SERVICE (ADMIN)
// ==========================
/**
 * @swagger
 * /api/services/{id}:
 *   delete:
 *     summary: Delete service (Admin only)
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
    '/:id',
    protect,
    restrictTo("admin"),
    serviceController.deleteService
);

module.exports = router;