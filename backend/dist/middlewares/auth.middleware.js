"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.verifyAuth = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const ws_1 = __importDefault(require("ws"));
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
const supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false, // Prevents session bleeding across server requests
    },
    realtime: {
        transport: ws_1.default, // Fixes the Node.js WebSocket crash
    },
});
const verifyAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            const error = new Error('Unauthorized: Missing or invalid token');
            error.statusCode = 401;
            return next(error);
        }
        const token = authHeader.split(' ')[1];
        // Verify token with Supabase
        const { data, error } = await supabase.auth.getUser(token);
        if (error || !data.user) {
            const authError = new Error('Unauthorized: Invalid token');
            authError.statusCode = 401;
            return next(authError);
        }
        req.user = data.user;
        next();
    }
    catch (err) {
        next(err);
    }
};
exports.verifyAuth = verifyAuth;
const requireRole = (requiredRole) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                const error = new Error('Unauthorized: No user found');
                error.statusCode = 401;
                return next(error);
            }
            const { data: profile, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', req.user.id)
                .single();
            if (error || !profile) {
                const fetchError = new Error('Forbidden: Could not verify permissions');
                fetchError.statusCode = 403;
                return next(fetchError);
            }
            if (profile.role !== requiredRole) {
                const roleError = new Error('Forbidden: Insufficient permissions');
                roleError.statusCode = 403;
                return next(roleError);
            }
            // Optionally attach role to user object
            req.user.role = profile.role;
            next();
        }
        catch (err) {
            next(err);
        }
    };
};
exports.requireRole = requireRole;
