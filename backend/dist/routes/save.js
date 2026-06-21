"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const db_service_1 = require("../services/db.service");
const router = (0, express_1.Router)();
router.post('/', auth_middleware_1.verifyAuth, async (req, res) => {
    try {
        const { cvHash, jobDescription, analysisData } = req.body;
        if (!cvHash || !jobDescription || !analysisData) {
            return res.status(400).json({ error: 'Missing required fields: cvHash, jobDescription, analysisData' });
        }
        if (!req.user || !req.user.id) {
            return res.status(401).json({ error: 'Unauthorized: No user found' });
        }
        await db_service_1.DbService.saveAnalysisRecord({
            userId: req.user.id,
            cvHash,
            jobDescription,
            analysisData
        });
        res.status(200).json({ message: 'Result saved successfully' });
    }
    catch (error) {
        console.error('[Save Route] Error:', error);
        res.status(500).json({ error: error.message || 'Failed to save result' });
    }
});
exports.default = router;
