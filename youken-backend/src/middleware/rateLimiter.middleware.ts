import { Request, Response, NextFunction } from "express";

interface RateLimiterOptions {
  windowMs: number;
  max: number;
  message?: string;
}

// Simple in-memory rate limiter (production would use Redis)
const store = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(opts: RateLimiterOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const entry = store.get(key);

    if (!entry || now > entry.resetAt) {
      store.set(key, { count: 1, resetAt: now + opts.windowMs });
      return next();
    }

    if (entry.count >= opts.max) {
      return res.status(429).json({
        success: false,
        error: opts.message || "Too many requests, please try again later",
        retryAfter: Math.ceil((entry.resetAt - now) / 1000),
      });
    }

    entry.count++;
    next();
  };
}
