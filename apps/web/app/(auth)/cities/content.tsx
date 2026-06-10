"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Loader2, Building2, CloudSun, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Select, type SelectItem } from "@repo/ui/select";
import { Dialog } from "@repo/ui/dialog";
import { apiFetch } from "@/lib/api";

type Continent = { id: string; name: string };
type Country = { id: string; name: string; flag?: string };
type Weather = { temp: number; icon: string; description: string } | { error: string } | null;

type City = {
  id: string; name: string; population: number;
  latitude: number; longitude: number;
  countryId: string;
  country: { id: string; name: string; flag?: string; continent: { id: string; name: string } };
  weather?: Weather;
};

async function fetchWeather(lat: number, lon: number): Promise<Weather> {
  const res = await apiFetch(`/api/external/weather?lat=${lat}&lon=${lon}`, { skipAuthRedirect: true });
  if (res?.main && res?.weather?.[0]) {
    return { temp: res.main.temp, icon: res.weather[0].icon, description: res.weather[0].description };
  }
  if (res?.error) return { error: res.error };
  return null;
}

export default function CitiesContent() {
  const searchParams = useSearchParams();
  const [cities, setCities] = useState<City[]>([]);
  const [continents, setContinents] = useState<Continent[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [continentFilter, setContinentFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState(searchParams.get("countryId") || "all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formPopulation, setFormPopulation] = useState("");
  const [formLat, setFormLat] = useState("");
  const [formLon, setFormLon] = useState("");
  const [formContinent, setFormContinent] = useState("");
  const [formCountryId, setFormCountryId] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<City | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiFetch("/api/continents").then((data) => {
      if (Array.isArray(data)) setContinents(data);
    });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ limit: "200" });
    if (continentFilter !== "all") params.set("continentId", continentFilter);
    apiFetch(`/api/countries?${params}`).then((res) => {
      setCountries(res?.data ?? []);
    });
  }, [continentFilter]);

  useEffect(() => {
    if (!formContinent) { setCountries([]); setFormCountryId(""); return; }
    apiFetch(`/api/countries?continentId=${formContinent}&limit=200`).then((res) => {
      setCountries(res?.data ?? []);
    });
  }, [formContinent]);

  const continentItems: SelectItem[] = [
    { value: "all", label: "Todos os continentes" },
    ...continents.map((c) => ({ value: c.id, label: c.name })),
  ];

  const countryItems: SelectItem[] = [
    { value: "all", label: "Todos os países" },
    ...countries.map((c) => ({ value: c.id, label: c.name })),
  ];

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (countryFilter !== "all") params.set("countryId", countryFilter);
    else if (continentFilter !== "all") params.set("continentId", continentFilter);
    params.set("page", String(page));
    params.set("limit", String(limit));

    const res = await apiFetch(`/api/cities?${params}`);
    if (!res) { setLoading(false); return; }
    const list: City[] = res.data ?? [];
    setTotal(res.total ?? 0);

    const withWeather = await Promise.all(
      list.map(async (city) => {
        const weather = await fetchWeather(city.latitude, city.longitude);
        return { ...city, weather };
      })
    );
    setCities(withWeather);
    setLoading(false);
  }, [countryFilter, continentFilter, page]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setFormName(""); setFormPopulation(""); setFormLat(""); setFormLon("");
    setFormContinent(""); setFormCountryId(""); setCountries([]);
    setFormError(""); setFormOpen(true);
  }

  function openEdit(c: City) {
    setEditingId(c.id);
    setFormName(c.name);
    setFormPopulation(String(c.population));
    setFormLat(String(c.latitude));
    setFormLon(String(c.longitude));
    setFormContinent(c.country.continent.id);
    setFormCountryId(c.countryId);
    setFormError("");
    setFormOpen(true);
  }

  async function handleSave() {
    setFormError("");
    if (!formName.trim() || !formCountryId) {
      setFormError("Preencha os campos obrigatórios");
      return;
    }
    const pop = parseInt(formPopulation);
    const lat = parseFloat(formLat);
    const lon = parseFloat(formLon);
    if (isNaN(pop) || pop < 0) { setFormError("População inválida"); return; }
    if (isNaN(lat) || lat < -90 || lat > 90) { setFormError("Latitude deve estar entre -90 e 90"); return; }
    if (isNaN(lon) || lon < -180 || lon > 180) { setFormError("Longitude deve estar entre -180 e 180"); return; }
    setSaving(true);

    const body = { name: formName.trim(), population: pop, latitude: lat, longitude: lon, countryId: formCountryId };
    const res = editingId
      ? await apiFetch(`/api/cities/${editingId}`, { method: "PUT", body: JSON.stringify(body) })
      : await apiFetch("/api/cities", { method: "POST", body: JSON.stringify(body) });
    setSaving(false);
    if (!res) return;
    if (res.error) {
      setFormError(typeof res.error === "string" ? res.error : "Erro ao salvar");
      return;
    }
    setFormOpen(false);
    toast.success(editingId ? "Cidade atualizada" : "Cidade criada");
    load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/cities/${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res === undefined || res?.success) {
      setDeleteTarget(null);
      toast.success("Cidade excluída");
      load();
      return;
    }
    if (res?.error) { toast.error(res.error); return; }
  }

  const totalPages = Math.ceil(total / limit);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-gray-500">
        <Loader2 size={20} className="animate-spin" />
        <span>Carregando...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cidades</h1>
        <Button onClick={openCreate}><Plus size={18} /> Nova</Button>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="w-56">
          <Select label="Filtrar por continente" value={continentFilter} onValueChange={(v) => { setContinentFilter(v); setCountryFilter("all"); setPage(1); }} items={continentItems} />
        </div>
        <div className="w-56">
          <Select label="Filtrar por país" value={countryFilter} onValueChange={(v) => { setCountryFilter(v); setPage(1); }} items={countryItems} />
        </div>
        <p className="text-sm text-gray-500">{total} cidade(s)</p>
      </div>

      {cities.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
            <Building2 size={48} />
            <p className="text-lg font-medium">Nenhuma cidade encontrada</p>
            <Button onClick={openCreate}>Criar primeira</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => (
            <Card key={c.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold text-gray-900">{c.name}</p>
                    <span className="shrink-0 flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                      {c.country.flag && <img src={c.country.flag} alt="" className="h-3 w-4 rounded-sm object-cover" />}
                      {c.country.name}
                    </span>
                  </div>
                  <div className="mt-1 space-y-0.5 text-sm text-gray-500">
                    <p>Pop: {c.population.toLocaleString()}</p>
                    <p>Lat: {c.latitude} | Lon: {c.longitude}</p>
                  </div>
                </div>

                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                      <MoreHorizontal size={18} />
                    </button>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Portal>
                    <DropdownMenu.Content align="end" sideOffset={4} className="z-50 w-40 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
                      <DropdownMenu.Item asChild>
                        <button onClick={() => openEdit(c)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <Pencil size={15} />
                          Editar
                        </button>
                      </DropdownMenu.Item>
                      <DropdownMenu.Item asChild>
                        <button onClick={() => setDeleteTarget(c)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 size={15} />
                          Excluir
                        </button>
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>

              {c.weather && "temp" in c.weather ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm">
                  <img src={`https://openweathermap.org/img/wn/${c.weather.icon}.png`} alt="" className="size-8" />
                  <div>
                    <p className="font-medium text-blue-700">{Math.round(c.weather.temp)}°C</p>
                    <p className="text-xs text-blue-500 capitalize">{c.weather.description}</p>
                  </div>
                </div>
              ) : "error" in (c.weather || {}) ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-yellow-50 px-3 py-2 text-xs text-yellow-600" title={(c.weather as any)?.error}>
                  <CloudSun size={14} />
                  {(c.weather as any)?.error}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-400">
                  <CloudSun size={14} />
                  Clima indisponível
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span className="text-sm text-gray-500">Página {page} de {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Próxima</Button>
        </div>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editingId ? "Editar cidade" : "Nova cidade"}
        description="Preencha os dados. Selecione um continente para carregar os países."
      >
        <div className="space-y-4">
          <Input label="Nome" placeholder="Ex: São Paulo" value={formName} onChange={(e) => setFormName(e.target.value)} />
          <Input label="População" type="number" placeholder="12300000" value={formPopulation} onChange={(e) => setFormPopulation(e.target.value)} />
          <Input label="Latitude" type="number" step="any" placeholder="-23.5505" value={formLat} onChange={(e) => setFormLat(e.target.value)} />
          <Input label="Longitude" type="number" step="any" placeholder="-46.6333" value={formLon} onChange={(e) => setFormLon(e.target.value)} />
          <Select
            label="Continente"
            value={formContinent}
            onValueChange={(v) => { setFormContinent(v); setFormCountryId(""); }}
            items={continents.map((c) => ({ value: c.id, label: c.name }))}
            placeholder="Selecione o continente"
          />
          <Select
            label="País"
            value={formCountryId}
            onValueChange={setFormCountryId}
            items={countries.map((c) => ({ value: c.id, label: c.name }))}
            placeholder={formContinent ? "Selecione o país" : "Selecione um continente primeiro"}
            disabled={!formContinent}
          />
          {formError && <p className="text-sm text-red-500">{formError}</p>}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Salvando..." : "Salvar"}</Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Excluir cidade"
        description={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Excluindo..." : "Excluir"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
