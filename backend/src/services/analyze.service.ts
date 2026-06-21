import { get_encoding } from 'tiktoken';
import { PDFParse } from 'pdf-parse';
import { analyzeResume } from './ai.service';
import { generateAnalysisHash, getCachedAnalysis, setCachedAnalysis } from './cache.service';
import { DbService } from './db.service';


const MAX_TOKENS = 6000;

export class AnalyzeService {
  /**
   * Process CV upload, extract text, check tokens, and orchestrate analysis
   */
  static async processCvUpload(fileBuffer: Buffer, mimetype: string, jobDescription: string) {
    let cvText = '';

    // 1. Parse File
    if (mimetype === 'application/pdf') {
      const parser = new PDFParse({ data: fileBuffer });
      const data = await parser.getText();
      cvText = data.text;
    } else if (mimetype === 'text/plain') {
      cvText = fileBuffer.toString('utf-8');
    } else {
      const error = new Error('Unsupported file type. Please upload a PDF or TXT file.');
      (error as any).statusCode = 400;
      throw error;
    }

    if (!cvText.trim()) {
      const error = new Error('Could not extract text from the provided CV.');
      (error as any).statusCode = 400;
      throw error;
    }

    // 2. Token Limit Check
    const enc = get_encoding('cl100k_base');
    const combinedText = `CV Content:\n${cvText}\n\n---\n\nJob Description:\n${jobDescription}`;
    const tokenCount = enc.encode(combinedText).length;
    enc.free();

    if (tokenCount > MAX_TOKENS) {
      const error = new Error(`Input is too long. The combined CV and Job Description contain ${tokenCount} tokens, exceeding the maximum limit of ${MAX_TOKENS} tokens. Please shorten your inputs.`);
      (error as any).statusCode = 400;
      throw error;
    }

    // 3. Cache Check
    const cvHash = generateAnalysisHash(cvText, jobDescription);
    const cachedResult = await getCachedAnalysis(cvHash);
    if (cachedResult) {
      return cachedResult;
    }

    // 4. Analyze via AI Service
    const analysisResult = await analyzeResume(cvText, jobDescription);

    // 5. Save Results to Cache
    await setCachedAnalysis(cvHash, analysisResult);

    // Automatic saving has been removed. Users must explicitly save results when logged in.
    return analysisResult;
  }
}
