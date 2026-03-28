const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const serviceRoutes = require('./routes/service.routes');
const authRoutes = require('./routes/auth.routes');

const app = express();


// ==========================
// 🔥 GLOBAL MIDDLEWARES
// ==========================
app.use(cors());
app.use(express.json());
app.use(helmet()); // 🔐 security headers

// 📊 Logging (dev only)
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}


// ==========================
// 📄 SWAGGER DOCS
// ==========================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// ==========================
// 🚀 ROUTES
// ==========================
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use("/uploads", express.static("uploads"));

// ==========================
// ❌ 404 HANDLER
// ==========================
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
});


// ==========================
// 🔥 GLOBAL ERROR HANDLER
// ==========================
app.use((err, req, res, next) => {
    console.error("🔥 ERROR:", err);

    // Default values
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // 🔥 Prisma errors
    if (err.code === 'P2002') {
        message = "Duplicate field value";
        statusCode = 400;
    }

    // 🔥 JWT errors
    if (err.name === 'JsonWebTokenError') {
        message = "Invalid token";
        statusCode = 401;
    }

    if (err.name === 'TokenExpiredError') {
        message = "Token expired";
        statusCode = 401;
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

module.exports = app;