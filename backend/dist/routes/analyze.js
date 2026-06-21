"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const analyze_service_1 = require("../services/analyze.service");
const analyze_schema_1 = require("../schemas/analyze.schema");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const rateLimiter_middleware_1 = require("../middlewares/rateLimiter.middleware");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
router.post('/', rateLimiter_middleware_1.rateLimiter, upload.single('cv'), (0, validate_middleware_1.validate)(analyze_schema_1.analyzeRequestSchema), async (req, res) => {
    // req.body is already validated and typed as per the schema, although here we manually cast or rely on runtime parsing.
    const { jobDescription } = req.body;
    const cvFile = req.file;
    if (!cvFile) {
        // Throw an error to be caught by error.middleware
        const error = new Error('CV file is required.');
        error.statusCode = 400;
        throw error;
    }
    const analysisResult = await analyze_service_1.AnalyzeService.processCvUpload(cvFile.buffer, cvFile.mimetype, jobDescription);
    res.json(analysisResult);
});
exports.default = router;
