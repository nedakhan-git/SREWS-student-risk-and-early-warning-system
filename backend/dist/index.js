"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("express-async-errors");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
// Routes
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const student_routes_1 = __importDefault(require("./routes/student.routes"));
const risk_routes_1 = __importDefault(require("./routes/risk.routes"));
const intervention_routes_1 = __importDefault(require("./routes/intervention.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const audit_routes_1 = __importDefault(require("./routes/audit.routes"));
// Memory store
const memoryStore_1 = require("./store/memoryStore");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/srews';
// ── Security middleware ────────────────────────────────────────────────────────
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'],
    credentials: true,
}));
app.use((0, express_rate_limit_1.default)({ windowMs: 15 * 60 * 1000, max: 2000 }));
// ── Request middleware ─────────────────────────────────────────────────────────
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test')
    app.use((0, morgan_1.default)('dev'));
// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({
    status: 'ok',
    timestamp: new Date(),
    service: 'SREWS Backend API',
    mlEngine: 'XGBoost v1.0',
    mode: mongoose_1.default.connection.readyState === 1 ? 'MongoDB' : 'MemoryStore',
}));
app.use('/api/auth', auth_routes_1.default);
app.use('/api/students', student_routes_1.default);
app.use('/api/risk', risk_routes_1.default);
app.use('/api/interventions', intervention_routes_1.default);
app.use('/api/notifications', notification_routes_1.default);
app.use('/api/analytics', analytics_routes_1.default);
app.use('/api/audit-logs', audit_routes_1.default);
// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
});
// ── Database connection with in-memory fallback ────────────────────────────────
async function startServer() {
    await memoryStore_1.memoryStore.seed();
    app.listen(PORT, () => {
        console.log(`🚀 SREWS Backend running on port ${PORT}`);
        console.log(`   Health check: http://localhost:${PORT}/api/health`);
        console.log(`   API Base URL: http://localhost:${PORT}/api`);
    });
    try {
        const mongoTarget = MONGODB_URI.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/]+)/i)?.[1]
            || 'configured MongoDB cluster';
        const database = MONGODB_URI.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i)?.[1];
        const target = database ? `${mongoTarget}/${database}` : mongoTarget;
        console.log(`⏳ Attempting MongoDB connection at: ${target}`);
        void mongoose_1.default
            .connect(MONGODB_URI, { serverSelectionTimeoutMS: 1500 })
            .then(() => console.log(`✅ MongoDB connected successfully at: ${target}`))
            .catch((err) => {
            console.log(`ℹ️  MongoDB unavailable (${err.message}). MemoryStore remains active.`);
        });
    }
    catch (err) {
        console.log(`ℹ️  MongoDB configuration error (${err.message}). MemoryStore remains active.`);
    }
}
startServer();
exports.default = app;
//# sourceMappingURL=index.js.map