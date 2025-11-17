// load environment variables: don't move it down
import dotenv from "dotenv";
dotenv.config()

// imports
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";

// setup JWKS (json web keys set) client
const client = jwksClient({
    jwksUri: process.env.JWKS_URI!,
    cache: true,
    cacheMaxEntries: 5,
    cacheMaxAge: 10 * 60 * 1000, // 10 minutes
});

// simple helper
const getSigningKey = async (kid: string): Promise<string> => {
    const key = await client.getSigningKey(kid);
    return key.getPublicKey();
};

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {

        // get auth header
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
            console.log("[AuthMiddleware]: missing or invalid authorization header!!");
            return res.status(401).json({ error: "missing or invalid authorization header!!" });
        }

        // get token
        const token = authHeader.split(" ")[1];
        if(!token) {
            console.log("[AuthMiddleware]: missing token!!");
            return res.status(401).json({error: "missing token!!"});
        }

        // decode token header (to get the kid)
        const decodedHeader = jwt.decode(token, { complete: true }) as { header: { kid: string } } | null;
        if (!decodedHeader || !decodedHeader.header.kid) {
            console.log("[AuthMiddleware]: invalid token header");
            return res.status(401).json({ error: "invalid token header!!" });
        }

        // retrieve public key for that kid
        const key = await getSigningKey(decodedHeader.header.kid);

        // verify the JWT using the correct public key
        const verified = jwt.verify(token, key, {
            algorithms: ["RS256"],
            issuer: process.env.JWT_ISSUER,
        });

        // attach verified payload to request
        (req as any).user = verified;
        console.log("[AuthMiddleware]: sucessfully passing on to next()")

        next();

    } catch (err) {
        console.error("[AuthMiddleware]:", err);
        res.status(401).json({ error: "unauthorized!!" });
    }
};

