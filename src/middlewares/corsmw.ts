import cors from 'cors'; 
import { type CorsOptions } from 'cors'; 


// define your whitelist
const allowedOrigins: string[] = [
    'https://your-production-app.com',
    'http://localhost:3000'
];

// define cors options
const corsOptions: CorsOptions = {
    origin: (origin, callback) => {
        // check if the request origin is in the allowed list
        // or if the origin is undefined (which is true for same-origin requests or tools like Postman)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            // block the request if the origin is not allowed
            callback(new Error('Not allowed by CORS'), false);
        }
    },
    // specify the allowed methods
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], 

    // set this to true if your frontend needs to send cookies, 
    // authorization headers, or TLS client certificates (i.e., credentials)
    credentials: true,

    // add additional headers that browsers should expose to the client side
    exposedHeaders: ['Content-Range', 'X-Content-Range'],

    // set the duration the preflight response can be cached (in seconds)
    maxAge: 3600 
};

// apply the CORS middleware to your application
export const corsMiddleware = cors(corsOptions);
