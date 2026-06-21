import { createClient } from '@supabase/supabase-js';
import ws from 'ws';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false, // Essential for backend/API environments
  },
  realtime: {
    transport: ws as any, // Prevents the Node.js WebSocket crash
  },
});

export interface AnalysisRecord {
  userId: string;
  cvHash: string;
  jobDescription: string;
  analysisData: any;
  createdAt?: Date;
}

export class DbService {
  static async saveAnalysisRecord(record: AnalysisRecord): Promise<void> {
    try {
      console.log(`[DbService] Saving analysis record for hash ${record.cvHash} to database...`);
      
      const { data, error } = await supabase
        .from('analyses')
        .insert([{
           user_id: record.userId,
           cv_hash: record.cvHash,
           job_description: record.jobDescription,
           analysis_data: record.analysisData
        }]);
        
      if (error) {
        console.error('[DbService] Supabase insert error:', error);
        throw error;
      }
      
      console.log(`[DbService] Record saved successfully.`);
    } catch (error) {
      console.error('[DbService] Error saving analysis record:', error);
      throw error;
    }
  }
}
