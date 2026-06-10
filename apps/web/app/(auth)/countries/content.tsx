"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, Loader2, MapPin, Download, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Select, type SelectItem } from "@repo/ui/select";
import { Dialog } from "@repo/ui/dialog";
import { apiFetch } from "@/lib/api";

type Continent = { id: string; name: string };
type Country = {
  id: string; name: string; population: number;
  officialLanguage: string; currency: string;
  flag?: string;
  continentId: string;
  continent: { id: string; name: string };
  _count?: { cities: number };
};

export default function CountriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [countries, setCountries] = useState<Country[]>([]);
  const [continents, setContinents] = useState<Continent[]>([]);
  const [loading, setLoading] = useState(true);
  const [continentFilter, setContinentFilter] = useState(searchParams.get("continentId") || "all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formPopulation, setFormPopulation] = useState("");
  const [formLanguage, setFormLanguage] = useState("");
  const [formCurrency, setFormCurrency] = useState("");
  const [formContinentId, setFormContinentId] = useState("");
  const [formFlag, setFormFlag] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Country | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiFetch("/api/continents").then((data) => {
      if (Array.isArray(data)) setContinents(data);
    });
  }, []);

  const continentItems: SelectItem[] = [
    { value: "all", label: "Todos os continentes" },
    ...continents.map((c) => ({ value: c.id, label: c.name })),
  ];

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (continentFilter !== "all") params.set("continentId", continentFilter);
    params.set("page", String(page));
    params.set("limit", String(limit));

    const res = await apiFetch(`/api/countries?${params}`);
    if (res) {
      setCountries(res.data ?? []);
      setTotal(res.total ?? 0);
    }
    setLoading(false);
  }, [continentFilter, page]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setFormName(""); setFormPopulation(""); setFormLanguage("");
    setFormCurrency(""); setFormContinentId(continentFilter !== "all" ? continentFilter : "");
    setFormFlag(""); setFormError(""); setFormOpen(true);
  }

  function openEdit(c: Country) {
    setEditingId(c.id);
    setFormName(c.name);
    setFormPopulation(String(c.population));
    setFormLanguage(c.officialLanguage);
    setFormCurrency(c.currency);
    setFormContinentId(c.continentId);
    setFormFlag(c.flag || "");
    setFormError("");
    setFormOpen(true);
  }

  async function handleImport() {
    if (!formName.trim()) {
      setFormError("Digite o nome do país");
      return;
    }
    setImporting(true);
    setFormError("");

    const searchName = formName.trim();
    const res = await apiFetch(`/api/external/countries/${encodeURIComponent(searchName)}`, { skipAuthRedirect: true });
    setImporting(false);

    if (!res || res.error) {
      setFormError(`"${searchName}" não encontrado. Tente em inglês (ex: Brazil, Germany).`);
      return;
    }
    const data = Array.isArray(res) ? res[0] : res;
    setFormName(data.name?.common || searchName);
    if (data.population) setFormPopulation(String(data.population));
    if (data.languages) setFormLanguage(Object.values(data.languages as Record<string, string>).join(", "));
    if (data.currencies) {
      setFormCurrency(
        Object.values(data.currencies as Record<string, { name: string; symbol: string }>)
          .map((c: any) => `${c.name} (${c.symbol})`).join(", ")
      );
    }
    if (data.flags?.png) setFormFlag(data.flags.png);
    toast.success("Dados importados da API");
  }

  async function handleSave() {
    setFormError("");
    if (!formName.trim() || !formContinentId) {
      setFormError("Preencha os campos obrigatórios");
      return;
    }
    const pop = parseInt(formPopulation);
    if (isNaN(pop) || pop < 0) { setFormError("População inválida"); return; }
    setSaving(true);
    const body: Record<string, any> = {
      name: formName.trim(),
      population: pop,
      officialLanguage: formLanguage.trim() || "Não informado",
      currency: formCurrency.trim() || "Não informada",
      continentId: formContinentId,
    };
    if (formFlag.trim()) body.flag = formFlag.trim();
    const res = editingId
      ? await apiFetch(`/api/countries/${editingId}`, { method: "PUT", body: JSON.stringify(body) })
      : await apiFetch("/api/countries", { method: "POST", body: JSON.stringify(body) });
    setSaving(false);
    if (!res) return;
    if (res.error) {
      setFormError(typeof res.error === "string" ? res.error : "Erro ao salvar");
      return;
    }
    setFormOpen(false);
    toast.success(editingId ? "País atualizado" : "País criado");
    load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/countries/${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res?.success) {
      setDeleteTarget(null);
      const msg = res.deletedCities > 0 ? `País excluído junto com ${res.deletedCities} cidade(s)` : "País excluído";
      toast.success(msg);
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
        <h1 className="text-2xl font-bold text-gray-900">Países</h1>
        <Button onClick={openCreate}><Plus size={18} /> Novo</Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-64">
          <Select label="Filtrar por continente" value={continentFilter} onValueChange={(v) => { setContinentFilter(v); setPage(1); }} items={continentItems} />
        </div>
        <p className="text-sm text-gray-500">{total} país(es)</p>
      </div>

      {countries.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
            <MapPin size={48} />
            <p className="text-lg font-medium">Nenhum país encontrado</p>
            <Button onClick={openCreate}>Criar primeiro</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <Card key={c.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 cursor-pointer" onClick={() => router.push(`/cities?countryId=${c.id}`)}>
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold text-gray-900">{c.name}</p>
                    <span className="shrink-0 rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600">{c.continent.name}</span>
                  </div>
                  <div className="mt-1 space-y-0.5 text-sm text-gray-500">
                    <p>Pop: {c.population.toLocaleString()}</p>
                    <p>Idioma: {c.officialLanguage}</p>
                    <p>Moeda: {c.currency}</p>
                  </div>
                  <p className="mt-1 text-xs text-gray-400">{c._count?.cities ?? 0} cidade(s)</p>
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
        title={editingId ? "Editar país" : "Novo país"}
        description="Preencha os dados ou clique em Importar para buscar da API REST Countries."
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input label="Nome" placeholder="Ex: Brazil (use inglês para importar)" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div className="pt-5">
              <Button variant="outline" onClick={handleImport} disabled={importing} className="h-[38px]">
                {importing ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                Importar
              </Button>
            </div>
          </div>
          <Input label="População" type="number" placeholder="214000000" value={formPopulation} onChange={(e) => setFormPopulation(e.target.value)} />
          <Input label="Idioma oficial" placeholder="Português" value={formLanguage} onChange={(e) => setFormLanguage(e.target.value)} />
          <Input label="Moeda" placeholder="Real (BRL)" value={formCurrency} onChange={(e) => setFormCurrency(e.target.value)} />
          <Select label="Continente" value={formContinentId} onValueChange={setFormContinentId} items={continents.map((c) => ({ value: c.id, label: c.name }))} />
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
        title="Excluir país"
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
