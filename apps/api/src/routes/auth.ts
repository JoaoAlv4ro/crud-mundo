import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { prisma } from "@repo/database";
import { registerSchema, loginSchema } from "@repo/shared";
import { authMiddleware } from "../middleware/auth.js";
import { logger } from "../lib/logger.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

router.post("/register", async (req, res) => {
    try {
        const result = registerSchema.safeParse(req.body);
        if (!result.success) {
            logger.warn({ errors: result.error.format() }, "register validation");
            res.status(400).json({ error: result.error.format() });
            return;
        }
        const { name, email, password } = result.data;

        const existing = await prisma.user.findUnique({ where: { email }});
        if (existing) {
            logger.warn({ email }, "register email already exists");
            res.status(409).json({error: "Email já cadastrado"});
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword ,},
            select: { id: true, name: true, email: true },
        });

        res.status(201).json(user)
    } catch (error) {
        logger.error({ error }, "register");
        res.status(500).json({error: "Internal Server Error"});
    }
})

router.post("/login", async (req, res) => {
    try {
        const result = loginSchema.safeParse(req.body);
        if (!result.success) {
            logger.warn({ errors: result.error.format() }, "login validation");
            res.status(400).json({ error: result.error.format() });
            return;
        }
        const { email, password } = result.data;

        const user = await prisma.user.findUnique({ where: {email} });
        if (!user) {
            logger.warn({ email }, "login email not found");
            res.status(401).json({ error: "Email não cadastrado" });
            return;
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            logger.warn({ email }, "login wrong password");
            res.status(401).json({ error: "Email ou senha inválidos" });
            return;
        }

        const token = jwt.sign(
            { userId: user.id, role: user.role},
            JWT_SECRET,
            { expiresIn: "7d" },
        );

        res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        logger.error({ error }, "login");
        res.status(500).json({ error: "Internal Server Error"})
    }
})

router.get("/me", authMiddleware, async (req, res) => {
    try {
        const userId = (req as any).userId;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, role: true },
        });
        if (!user) {
            logger.warn({ userId }, "me user not found");
            res.status(404).json({ error: "Usuário não encontrado" });
            return;
        }
        res.json(user);
    } catch (error) {
        logger.error({ error }, "me");
        res.status(500).json({ error: "Internal Server Error" });
    }
});

export { router as authRouter };