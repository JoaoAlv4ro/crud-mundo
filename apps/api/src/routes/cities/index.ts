import { Router } from "express";
import { prisma } from "@repo/database";
import { createCitySchema, updateCitySchema } from "@repo/shared";
import { logger } from "../../lib/logger.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const where: any = {};
    if (req.query.countryId) {
      where.countryId = req.query.countryId as string;
    }
    if (req.query.continentId) {
      where.country = { continentId: req.query.continentId as string };
    }

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const [cities, total] = await Promise.all([
      prisma.city.findMany({
        where,
        include: {
          country: {
            select: { id: true, name: true, flag: true, continent: { select: { id: true, name: true } } },
          },
        },
        orderBy: { name: "asc" },
        skip,
        take: limit,
      }),
      prisma.city.count({ where }),
    ]);

    res.json({ data: cities, total, page, limit });
  } catch (error) {
    logger.error({ error }, "list cities");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const city = await prisma.city.findUnique({
      where: { id: req.params.id },
      include: {
        country: {
          select: { id: true, name: true, continent: { select: { id: true, name: true } } },
        },
      },
    });
    if (!city) {
      res.status(404).json({ error: "Cidade não encontrada" });
      return;
    }
    res.json(city);
  } catch (error) {
    logger.error({ error }, "get city");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const result = createCitySchema.safeParse(req.body);
    if (!result.success) {
      logger.warn({ errors: result.error.format() }, "create city validation");
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const country = await prisma.country.findUnique({
      where: { id: result.data.countryId },
    });
    if (!country) {
      res.status(404).json({ error: "País não encontrado" });
      return;
    }

    const existing = await prisma.city.findUnique({
      where: { name_countryId: { name: result.data.name, countryId: result.data.countryId } },
    });
    if (existing) {
      res.status(409).json({ error: "Cidade já cadastrada neste país" });
      return;
    }

    const city = await prisma.city.create({ data: result.data });
    res.status(201).json(city);
  } catch (error) {
    logger.error({ error }, "create city");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const result = updateCitySchema.safeParse(req.body);
    if (!result.success) {
      logger.warn({ errors: result.error.format() }, "update city validation");
      res.status(400).json({ error: result.error.format() });
      return;
    }

    const city = await prisma.city.findUnique({
      where: { id: req.params.id },
    });
    if (!city) {
      res.status(404).json({ error: "Cidade não encontrada" });
      return;
    }

    if (result.data.countryId) {
      const country = await prisma.country.findUnique({
        where: { id: result.data.countryId },
      });
      if (!country) {
        res.status(404).json({ error: "País não encontrado" });
        return;
      }
    }

    const updated = await prisma.city.update({
      where: { id: req.params.id },
      data: result.data,
    });
    res.json(updated);
  } catch (error) {
    logger.error({ error }, "update city");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const city = await prisma.city.findUnique({
      where: { id: req.params.id },
    });
    if (!city) {
      res.status(404).json({ error: "Cidade não encontrada" });
      return;
    }

    await prisma.city.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    logger.error({ error }, "delete city");
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export { router as citiesRouter };
