import { prisma } from "./index";
import bcrypt from "bcryptjs";

const continents = [
  { name: "América do Sul", description: "América do Sul é um continente que compreende a porção meridional da América." },
  { name: "América do Norte", description: "América do Norte é um subcontinente que compreende a porção setentrional do continente americano." },
  { name: "Europa", description: "Europa é um dos seis continentes do mundo, compreendendo a península ocidental da Eurásia." },
  { name: "Ásia", description: "Ásia é o maior dos continentes, tanto em área quanto em população." },
  { name: "África", description: "África é o terceiro continente mais extenso, depois da Ásia e da América." },
  { name: "Oceania", description: "Oceania é um continente que compreende a Austrália e ilhas do Oceano Pacífico." },
  { name: "Antártida", description: "Antártida é o continente mais frio, mais seco e mais ventoso da Terra." },
];

const countriesByContinent: Record<string, { name: string; population: number; officialLanguage: string; currency: string; flag?: string }[]> = {
  "América do Sul": [
    { name: "Brasil", population: 214000000, officialLanguage: "Português", currency: "Real (BRL)", flag: "https://flagcdn.com/br.svg" },
    { name: "Argentina", population: 45800000, officialLanguage: "Espanhol", currency: "Peso (ARS)", flag: "https://flagcdn.com/ar.svg" },
    { name: "Chile", population: 19600000, officialLanguage: "Espanhol", currency: "Peso (CLP)", flag: "https://flagcdn.com/cl.svg" },
    { name: "Colômbia", population: 52000000, officialLanguage: "Espanhol", currency: "Peso (COP)", flag: "https://flagcdn.com/co.svg" },
    { name: "Peru", population: 34000000, officialLanguage: "Espanhol", currency: "Sol (PEN)", flag: "https://flagcdn.com/pe.svg" },
  ],
  "América do Norte": [
    { name: "Estados Unidos", population: 331000000, officialLanguage: "Inglês", currency: "Dólar (USD)", flag: "https://flagcdn.com/us.svg" },
    { name: "Canadá", population: 38000000, officialLanguage: "Inglês, Francês", currency: "Dólar (CAD)", flag: "https://flagcdn.com/ca.svg" },
    { name: "México", population: 128000000, officialLanguage: "Espanhol", currency: "Peso (MXN)", flag: "https://flagcdn.com/mx.svg" },
  ],
  Europa: [
    { name: "Alemanha", population: 83000000, officialLanguage: "Alemão", currency: "Euro (EUR)", flag: "https://flagcdn.com/de.svg" },
    { name: "França", population: 67000000, officialLanguage: "Francês", currency: "Euro (EUR)", flag: "https://flagcdn.com/fr.svg" },
    { name: "Reino Unido", population: 67000000, officialLanguage: "Inglês", currency: "Libra (GBP)", flag: "https://flagcdn.com/gb.svg" },
    { name: "Itália", population: 59000000, officialLanguage: "Italiano", currency: "Euro (EUR)", flag: "https://flagcdn.com/it.svg" },
    { name: "Espanha", population: 47000000, officialLanguage: "Espanhol", currency: "Euro (EUR)", flag: "https://flagcdn.com/es.svg" },
  ],
  Ásia: [
    { name: "Japão", population: 125000000, officialLanguage: "Japonês", currency: "Iene (JPY)", flag: "https://flagcdn.com/jp.svg" },
    { name: "China", population: 1400000000, officialLanguage: "Mandarim", currency: "Yuan (CNY)", flag: "https://flagcdn.com/cn.svg" },
    { name: "Índia", population: 1400000000, officialLanguage: "Hindi, Inglês", currency: "Rupia (INR)", flag: "https://flagcdn.com/in.svg" },
    { name: "Coreia do Sul", population: 51000000, officialLanguage: "Coreano", currency: "Won (KRW)", flag: "https://flagcdn.com/kr.svg" },
  ],
  África: [
    { name: "África do Sul", population: 60000000, officialLanguage: "11 línguas oficiais", currency: "Rand (ZAR)", flag: "https://flagcdn.com/za.svg" },
    { name: "Nigéria", population: 206000000, officialLanguage: "Inglês", currency: "Naira (NGN)", flag: "https://flagcdn.com/ng.svg" },
    { name: "Egito", population: 104000000, officialLanguage: "Árabe", currency: "Libra (EGP)", flag: "https://flagcdn.com/eg.svg" },
  ],
  Oceania: [
    { name: "Austrália", population: 26000000, officialLanguage: "Inglês", currency: "Dólar (AUD)", flag: "https://flagcdn.com/au.svg" },
    { name: "Nova Zelândia", population: 5100000, officialLanguage: "Inglês, Maori", currency: "Dólar (NZD)", flag: "https://flagcdn.com/nz.svg" },
  ],
};

async function main() {
  const adminEmail = "admin@email.com";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: "Admin",
        email: adminEmail,
        password: await bcrypt.hash("123456", 10),
        role: "ADMIN",
      },
    });
    console.log("Admin criado: admin@email.com / 123456");
  } else {
    console.log("Admin já existe, pulando.");
  }

  for (const cont of continents) {
    let continent = await prisma.continent.findUnique({ where: { name: cont.name } });
    if (continent) {
      console.log(`Continente "${cont.name}" já existe, pulando.`);
    } else {
      continent = await prisma.continent.create({ data: cont });
      console.log(`Continente criado: ${continent.name}`);
    }

    const countries = countriesByContinent[cont.name] || [];
    for (const c of countries) {
      const existingCountry = await prisma.country.findUnique({ where: { name: c.name } });
      if (existingCountry) {
        if (c.flag && !existingCountry.flag) {
          await prisma.country.update({ where: { id: existingCountry.id }, data: { flag: c.flag } });
          console.log(`  Bandeira atualizada: ${c.name}`);
        } else {
          console.log(`  País "${c.name}" já existe, pulando.`);
        }
        continue;
      }
      await prisma.country.create({
        data: { ...c, continentId: continent.id, flag: c.flag },
      });
      console.log(`  País criado: ${c.name}`);
    }
  }
}

main().finally(() => prisma.$disconnect());
