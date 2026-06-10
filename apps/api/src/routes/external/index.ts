import { Router } from "express";
import { logger } from "../../lib/logger.js";

const router = Router();

router.get("/countries/:name", async (req, res) => {
  try {
    const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(req.params.name)}`);
    if (!response.ok) {
      res.status(response.status).json({ error: "País não encontrado na API externa" });
      return;
    }
    const data = await response.json();
    res.json(data);
  } catch (error) {
    logger.error({ error }, "external countries api");
    res.status(500).json({ error: "Erro ao consultar API de países" });
  }
});

router.get("/weather", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      res.status(400).json({ error: "lat e lon são obrigatórios" });
      return;
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: "OPENWEATHER_API_KEY não configurada" });
      return;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`;
    const response = await fetch(url);
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      logger.warn({ status: response.status, body: errorBody }, "weather api error");
      res.status(response.status).json({
        error: `Erro ao consultar clima: ${errorBody.message || response.statusText}`,
      });
      return;
    }
    const data = await response.json();
    res.json(data);
  } catch (error) {
    logger.error({ error }, "external weather api");
    res.status(500).json({ error: "Erro ao consultar API de clima" });
  }
});

export { router as externalRouter };
