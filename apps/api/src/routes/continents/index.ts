import { Router } from "express";
import { prisma } from "@repo/database";
import { createContinentSchema, updateContinentSchema } from "@repo/shared";
import { logger } from "../../lib/logger.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const continents = await prisma.continent.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { countries: true } } },
    });
    res.json(continents);
  } catch (error) {
    logger.error({ error }, "list continents");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const continent = await prisma.continent.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { countries: true } } },
    });
    if (!continent) {
      res.status(404).json({ error: "Continente não encontrado" });
      return;
    }
    res.json(continent);
  } catch (error) {
    logger.error({ error }, "get continent");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const result = createContinentSchema.safeParse(req.body);
    if (!result.success) {
      logger.warn({ errors: result.error.format() }, "create continent validation");
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const existing = await prisma.continent.findUnique({
      where: { name: result.data.name },
    });
    if (existing) {
      res.status(409).json({ error: "Continente já existe" });
      return;
    }

    const continent = await prisma.continent.create({ data: result.data });
    res.status(201).json(continent);
  } catch (error) {
    logger.error({ error }, "create continent");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const result = updateContinentSchema.safeParse(req.body);
    if (!result.success) {
      logger.warn({ errors: result.error.format() }, "update continent validation");
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const continent = await prisma.continent.findUnique({
      where: { id: req.params.id },
    });
    if (!continent) {
      res.status(404).json({ error: "Continente não encontrado" });
      return;
    }

    const updated = await prisma.continent.update({
      where: { id: req.params.id },
      data: result.data,
    });
    res.json(updated);
  } catch (error) {
    logger.error({ error }, "update continent");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const continent = await prisma.continent.findUnique({
      where: { id: req.params.id },
    });
    if (!continent) {
      res.status(404).json({ error: "Continente não encontrado" });
      return;
    }

    const countryCount = await prisma.country.count({
      where: { continentId: req.params.id },
    });
    if (countryCount > 0) {
      res.status(409).json({
        error: `Não é possível excluir: existem ${countryCount} país(es) vinculado(s) a este continente`,
      });
      return;
    }

    await prisma.continent.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    logger.error({ error }, "delete continent");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export { router as continentsRouter };
