// load environment variables: don't move it down
import dotenv from "dotenv";
dotenv.config()

import type { Request, Response, NextFunction } from "express";
import { redisClient } from "../redisClient.js";

// --- configuration ---
const WINDOW_SIZE_IN_SECONDS = Number(process.env.WINDOW_SIZE_IN_SECONDS)   ||  60;     // 1 minute
const MAX_REQUESTS_PER_WINDOW = Number(process.env.MAX_REQUESTS_PER_WINDOW) || 100;     // 100 requests per minute
const MAX_REQUESTS_UNAUTHED = Number(process.env.MAX_REQUESTS_UNAUTHED)     || 20;      // Unauthenticated users get fewer requests

export const rateLimiterMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    // Ensure Redis client is connected, otherwise fail open
    if (!redisClient.isReady) {
        console.warn("[rateLimiterMiddleware]: Redis not connected. Failing open.");
        return next();
    }

    try {
        // get the user ID from the authenticated user(set by authMiddleware)
        const userId = (req as any).user?.sub; // 'sub' is a standard JWT claim for subject/user ID

        // determine the identifier and max requests
        const identifier = userId || req.ip;
        const maxRequests = userId ? MAX_REQUESTS_PER_WINDOW : MAX_REQUESTS_UNAUTHED;

        // create a unique key for this user/ip in redis
        const redisKey = `rate-limit:${identifier}`;

        // increment the count for the user
        const currentCount = await redisClient.incr(redisKey);

        // set the expiry only on the first request in the window
        if (currentCount === 1) {
            await redisClient.expire(redisKey, WINDOW_SIZE_IN_SECONDS);
        }

        // check if the count exceeds the limit
        if (currentCount > maxRequests) {
            console.log(`[rateLimiterMiddleware]: Rate limit exceeded for ${identifier}`);
            return res.status(429).json({ error: "Too Many Requests" });
        }

        // allow the request to proceed
        console.log("[rateLimiterMiddleware]: sucessfully passing on to next()")
        next();

    } catch (err) {
        console.error("[rateLimiterMiddleware]: error in redis: ", err);
        // "fail open" - if redis fails, let the request through
        // this prevents the rate limiter from taking down the whole app
        next();
    }
};