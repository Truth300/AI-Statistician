import { Router } from 'express';
import multer from 'multer';
import { AnalyzeService } from '../services/analyze.service';
import { analyzeRequestSchema, AnalyzeRequest } from '../schemas/analyze.schema';
import { validate } from '../middlewares/validate.middleware';
import { rateLimiter } from '../middlewares/rateLimiter.middleware';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post(
  '/', 
  rateLimiter,
  upload.single('cv'), 
  validate(analyzeRequestSchema), 
  async (req, res) => {
    // req.body is already validated and typed as per the schema, although here we manually cast or rely on runtime parsing.
    const { jobDescription } = req.body as AnalyzeRequest;
    const cvFile = req.file;

    if (!cvFile) {
      // Throw an error to be caught by error.middleware
      const error = new Error('CV file is required.');
      (error as any).statusCode = 400;
      throw error;
    }

    const analysisResult = await AnalyzeService.processCvUpload(
      cvFile.buffer, 
      cvFile.mimetype, 
      jobDescription
    );

    res.json(analysisResult);
  }
);

export default router;
