import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    if (!header) {
        res.status(401).json({ error: "Token não fornecido" });
        return;
    }

    try {
        const token = header.replace("Bearer ", "");
        const payload = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
        (req as any).userId = payload.userId;
        next();
    } catch {
        res.status(401).json({ error: "Token inválido" });
        return;
    }
}