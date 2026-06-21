import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false, // Prevents session bleeding across server requests
  },
  realtime: {
    transport: ws as any, // Fixes the Node.js WebSocket crash
  },
});

export interface AuthRequest extends Request {
  user?: any;
}

export const verifyAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Unauthorized: Missing or invalid token');
      (error as any).statusCode = 401;
      return next(error);
    }

    const token = authHeader.split(' ')[1];
    
    // Verify token with Supabase
    const { data, error } = await supabase.auth.getUser(token);
    
    if (error || !data.user) {
      const authError = new Error('Unauthorized: Invalid token');
      (authError as any).statusCode = 401;
      return next(authError);
    }

    req.user = data.user;
    next();
  } catch (err) {
    next(err);
  }
};

export const requireRole = (requiredRole: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        const error = new Error('Unauthorized: No user found');
        (error as any).statusCode = 401;
        return next(error);
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', req.user.id)
        .single();

      if (error || !profile) {
        const fetchError = new Error('Forbidden: Could not verify permissions');
        (fetchError as any).statusCode = 403;
        return next(fetchError);
      }

      if (profile.role !== requiredRole) {
        const roleError = new Error('Forbidden: Insufficient permissions');
        (roleError as any).statusCode = 403;
        return next(roleError);
      }

      // Optionally attach role to user object
      req.user.role = profile.role;
      next();
    } catch (err) {
      next(err);
    }
  };
};
