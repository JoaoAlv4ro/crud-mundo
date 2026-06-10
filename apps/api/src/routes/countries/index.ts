import { Router } from "express";
import { prisma } from "@repo/database";
import { createCountrySchema, updateCountrySchema } from "@repo/shared";
import { logger } from "../../lib/logger.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const where: any = {};
    if (req.query.continentId) {
      where.continentId = req.query.continentId as string;
    }

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const [countries, total] = await Promise.all([
      prisma.country.findMany({
        where,
        include: {
          continent: { select: { id: true, name: true } },
          _count: { select: { cities: true } },
        },
        orderBy: { name: "asc" },
        skip,
        take: limit,
      }),
      prisma.country.count({ where }),
    ]);

    res.json({ data: countries, total, page, limit });
  } catch (error) {
    logger.error({ error }, "list countries");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const country = await prisma.country.findUnique({
      where: { id: req.params.id },
      include: {
        continent: { select: { id: true, name: true } },
        _count: { select: { cities: true } },
      },
    });
    if (!country) {
      res.status(404).json({ error: "País não encontrado" });
      return;
    }
    res.json(country);
  } catch (error) {
    logger.error({ error }, "get country");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const result = createCountrySchema.safeParse(req.body);
    if (!result.success) {
      logger.warn({ errors: result.error.format() }, "create country validation");
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const continent = await prisma.continent.findUnique({
      where: { id: result.data.continentId },
    });
    if (!continent) {
      res.status(404).json({ error: "Continente não encontrado" });
      return;
    }

    const existing = await prisma.country.findUnique({
      where: { name: result.data.name },
    });
    if (existing) {
      res.status(409).json({ error: "País já existe" });
      return;
    }

    const country = await prisma.country.create({ data: result.data });
    res.status(201).json(country);
  } catch (error) {
    logger.error({ error }, "create country");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const result = updateCountrySchema.safeParse(req.body);
    if (!result.success) {
      logger.warn({ errors: result.error.format() }, "update country validation");
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const country = await prisma.country.findUnique({
      where: { id: req.params.id },
    });
    if (!country) {
      res.status(404).json({ error: "País não encontrado" });
      return;
    }

    if (result.data.continentId) {
      const continent = await prisma.continent.findUnique({
        where: { id: result.data.continentId },
      });
      if (!continent) {
        res.status(404).json({ error: "Continente não encontrado" });
        return;
      }
    }

    const updated = await prisma.country.update({
      where: { id: req.params.id },
      data: result.data,
    });
    res.json(updated);
  } catch (error) {
    logger.error({ error }, "update country");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const country = await prisma.country.findUnique({
      where: { id: req.params.id },
    });
    if (!country) {
      res.status(404).json({ error: "País não encontrado" });
      return;
    }

    const cityCount = await prisma.city.count({
      where: { countryId: req.params.id },
    });
    if (cityCount > 0) {
      res.status(409).json({
        error: `Não é possível excluir: existem ${cityCount} cidade(s) vinculada(s) a este país`,
      });
      return;
    }

    await prisma.country.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    logger.error({ error }, "delete country");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export { router as countriesRouter };
