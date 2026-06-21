"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyzeService = void 0;
const tiktoken_1 = require("tiktoken");
const pdf_parse_1 = require("pdf-parse");
const ai_service_1 = require("./ai.service");
const cache_service_1 = require("./cache.service");
const MAX_TOKENS = 6000;
class AnalyzeService {
    /**
     * Process CV upload, extract text, check tokens, and orchestrate analysis
     */
    static async processCvUpload(fileBuffer, mimetype, jobDescription) {
        let cvText = '';
        // 1. Parse File
        if (mimetype === 'application/pdf') {
            const parser = new pdf_parse_1.PDFParse({ data: fileBuffer });
            const data = await parser.getText();
            cvText = data.text;
        }
        else if (mimetype === 'text/plain') {
            cvText = fileBuffer.toString('utf-8');
        }
        else {
            const error = new Error('Unsupported file type. Please upload a PDF or TXT file.');
            error.statusCode = 400;
            throw error;
        }
        if (!cvText.trim()) {
            const error = new Error('Could not extract text from the provided CV.');
            error.statusCode = 400;
            throw error;
        }
        // 2. Token Limit Check
        const enc = (0, tiktoken_1.get_encoding)('cl100k_base');
        const combinedText = `CV Content:\n${cvText}\n\n---\n\nJob Description:\n${jobDescription}`;
        const tokenCount = enc.encode(combinedText).length;
        enc.free();
        if (tokenCount > MAX_TOKENS) {
            const error = new Error(`Input is too long. The combined CV and Job Description contain ${tokenCount} tokens, exceeding the maximum limit of ${MAX_TOKENS} tokens. Please shorten your inputs.`);
            error.statusCode = 400;
            throw error;
        }
        // 3. Cache Check
        const cvHash = (0, cache_service_1.generateAnalysisHash)(cvText, jobDescription);
        const cachedResult = await (0, cache_service_1.getCachedAnalysis)(cvHash);
        if (cachedResult) {
            return cachedResult;
        }
        // 4. Analyze via AI Service
        const analysisResult = await (0, ai_service_1.analyzeResume)(cvText, jobDescription);
        // 5. Save Results to Cache
        await (0, cache_service_1.setCachedAnalysis)(cvHash, analysisResult);
        // Automatic saving has been removed. Users must explicitly save results when logged in.
        return analysisResult;
    }
}
exports.AnalyzeService = AnalyzeService;
