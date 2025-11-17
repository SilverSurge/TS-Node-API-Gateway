// load environment variables: don't move it down
import dotenv from "dotenv";
dotenv.config()

// imports
import { createClient, type RedisClientType } from "redis";

// create redis client
export const redisClient: RedisClientType = createClient({
    // Use a REDIS_URL from your .env file, or default to localhost
    url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// centralized error listener
redisClient.on('error', (err) => {
    console.error('[redisClient]: ', err);
});

// function to connect the client
export const connectRedis = async () => {
    if (redisClient.isReady) {
        return;
    }
    try {
        await redisClient.connect();
        console.log('[redisClient]: connected to redis successfully ... ');
    } catch (err) {
        console.error('[redisClient]: failed to connect to redis!!', err);
        // if redis is critical, you might want to exit the process
        // process.exit(1); 
    }
};