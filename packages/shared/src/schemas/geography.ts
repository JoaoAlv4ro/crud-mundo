import { z } from "zod";

export const createContinentSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
});

export const updateContinentSchema = createContinentSchema.partial();

export const createCountrySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  population: z.number().int().nonnegative("População deve ser um número positivo"),
  officialLanguage: z.string().min(1, "Idioma oficial é obrigatório"),
  currency: z.string().min(1, "Moeda é obrigatória"),
  continentId: z.string().min(1, "Continente é obrigatório"),
  flag: z.string().optional(),
});

export const updateCountrySchema = createCountrySchema.partial();

export const createCitySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  population: z.number().int().nonnegative("População deve ser um número positivo"),
  latitude: z.number().min(-90).max(90, "Latitude deve estar entre -90 e 90"),
  longitude: z.number().min(-180).max(180, "Longitude deve estar entre -180 e 180"),
  countryId: z.string().min(1, "País é obrigatório"),
});

export const updateCitySchema = createCitySchema.partial();

export type CreateContinentInput = z.infer<typeof createContinentSchema>;
export type UpdateContinentInput = z.infer<typeof updateContinentSchema>;
export type CreateCountryInput = z.infer<typeof createCountrySchema>;
export type UpdateCountryInput = z.infer<typeof updateCountrySchema>;
export type CreateCityInput = z.infer<typeof createCitySchema>;
export type UpdateCityInput = z.infer<typeof updateCitySchema>;
