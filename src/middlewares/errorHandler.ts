import type { Request, Response, NextFunction } from "express";

// define a custom error interface
interface HttpError extends Error {
    statusCode?: number;
    data?: any;
}

export const globalErrorHandler = (
    err: HttpError,     // the error object passed from express
    req: Request,
    res: Response,
    next: NextFunction  // The next function is required even if not used
) => {

    // log the full error stack internally
    // IMPORTANT: never send the full error stack to the client
    console.error("[GlobalErrorHandler]: An unhandled error occurred: ", err);

    // determine the status code if available, otherwise default to 500
    const statusCode = err.statusCode || 500;

    // determine client message,
    // if it's a 500 error, return a generic message to prevent information leakage
    const message = statusCode === 500 
        ? "Internal Server Error" 
        : err.message || "Something went wrong";

    // send the standardized error response to the client
    res.status(statusCode).json({
        error: message,
        data: err.data
    });
};