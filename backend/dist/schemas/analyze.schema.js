"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeRequestSchema = void 0;
const zod_1 = require("zod");
exports.analyzeRequestSchema = zod_1.z.object({
    jobDescription: zod_1.z.string()
        .min(50, 'Job description must be at least 50 characters.')
        .max(10000, 'Job description is too long. Max 10000 characters.')
});
