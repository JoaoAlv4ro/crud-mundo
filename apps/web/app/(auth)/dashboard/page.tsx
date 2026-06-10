"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, MapPin, Building2, Loader2, ArrowRight } from "lucide-react";
import { Card } from "@repo/ui/card";
import { apiFetch } from "@/lib/api";

type Stats = {
  continents: number;
  countries: number;
  cities: number;
};

const modules = [
  { href: "/continents", label: "Continentes", icon: Globe, desc: "Gerenciar continentes", color: "text-emerald-600 bg-emerald-50" },
  { href: "/countries", label: "Países", icon: MapPin, desc: "Gerenciar países", color: "text-blue-600 bg-blue-50" },
  { href: "/cities", label: "Cidades", icon: Building2, desc: "Gerenciar cidades", color: "text-violet-600 bg-violet-50" },
];

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function load() {
      const continents = apiFetch("/api/continents");
      const countries = apiFetch("/api/countries?limit=1");
      const cities = apiFetch("/api/cities?limit=1");

      const [cData, coData, ciData] = await Promise.all([continents, countries, cities]);
      setStats({
        continents: Array.isArray(cData) ? cData.length : 0,
        countries: coData?.total ?? 0,
        cities: ciData?.total ?? 0,
      });
    }
    load();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie continentes, países e cidades do mundo.
        </p>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Globe size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.continents}</p>
                <p className="text-sm text-gray-500">Continentes</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <MapPin size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.countries}</p>
                <p className="text-sm text-gray-500">Países</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Building2 size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.cities}</p>
                <p className="text-sm text-gray-500">Cidades</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Gerenciar</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {modules.map(({ href, label, icon: Icon, desc, color }) => (
            <Link key={href} href={href}>
              <Card className="cursor-pointer transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`flex size-12 items-center justify-center rounded-xl ${color}`}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{label}</p>
                      <p className="text-sm text-gray-500">{desc}</p>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-gray-300" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
