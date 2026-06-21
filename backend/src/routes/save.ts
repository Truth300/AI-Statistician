import { Router } from 'express';
import { verifyAuth, AuthRequest } from '../middlewares/auth.middleware';
import { DbService } from '../services/db.service';

const router = Router();

router.post('/', verifyAuth, async (req: AuthRequest, res) => {
  try {
    const { cvHash, jobDescription, analysisData } = req.body;
    
    if (!cvHash || !jobDescription || !analysisData) {
      return res.status(400).json({ error: 'Missing required fields: cvHash, jobDescription, analysisData' });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Unauthorized: No user found' });
    }

    await DbService.saveAnalysisRecord({
      userId: req.user.id,
      cvHash,
      jobDescription,
      analysisData
    });

    res.status(200).json({ message: 'Result saved successfully' });
  } catch (error: any) {
    console.error('[Save Route] Error:', error);
    res.status(500).json({ error: error.message || 'Failed to save result' });
  }
});

export default router;
