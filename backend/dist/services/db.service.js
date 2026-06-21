"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbService = exports.supabase = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const ws_1 = __importDefault(require("ws"));
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
exports.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false, // Essential for backend/API environments
    },
    realtime: {
        transport: ws_1.default, // Prevents the Node.js WebSocket crash
    },
});
class DbService {
    static async saveAnalysisRecord(record) {
        try {
            console.log(`[DbService] Saving analysis record for hash ${record.cvHash} to database...`);
            const { data, error } = await exports.supabase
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
        }
        catch (error) {
            console.error('[DbService] Error saving analysis record:', error);
            throw error;
        }
    }
}
exports.DbService = DbService;
