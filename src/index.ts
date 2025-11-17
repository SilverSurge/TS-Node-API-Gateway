// load environment variables: don't move it down
import dotenv from "dotenv";
dotenv.config()

// imports
import express from "express";
import helmet from "helmet";
import { loggerMiddleware } from "./middlewares/logger.js"
import { authMiddleware } from "./middlewares/jwtAuth.js";
import { connectRedis } from "./redisClient.js";
import { rateLimiterMiddleware } from "./middlewares/rateLimiting.js";
import { corsMiddleware } from "./middlewares/corsMw.js";
import { globalErrorHandler } from "./middlewares/errorHandler.js";



// create express app
const app = express();
app.use(express.json());


const setupMiddlewares = async () => {

    // await redis connection
    await connectRedis();

    // middleware pipeline

    // helmet for security headers
    app.use(helmet());

    // cors middleware
    app.use(corsMiddleware);
    
    // logger middleware
    app.use(loggerMiddleware);

    // auth middleware
    app.use(authMiddleware);

    // rate limiting middleware
    app.use(rateLimiterMiddleware);

}
await setupMiddlewares();

// setup routes
app.get("/ping", (_, res) => {
    res.status(200).json({"ping": "pong"});
})


// catch all unhandled routes
app.use((req, res, next) => {
    // return a 404 response for any unhandled routes
    res.status(404).json({ error: "Not Found" });
});

// global error handler (must be last)
// this will catch any error thrown by any middleware or route handler above it
app.use(globalErrorHandler);

// start listening
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));