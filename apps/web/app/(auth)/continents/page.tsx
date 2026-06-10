"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, Globe, MoreHorizontal, Pencil, Trash2, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Dialog } from "@repo/ui/dialog";
import { apiFetch } from "@/lib/api";

type Continent = {
  id: string;
  name: string;
  description: string;
  _count?: { countries: number };
};

export default function ContinentsPage() {
  const router = useRouter();
  const [continents, setContinents] = useState<Continent[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Continent | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const data = await apiFetch("/api/continents");
    if (Array.isArray(data)) setContinents(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setFormName(""); setFormDescription(""); setFormError("");
    setFormOpen(true);
  }

  function openEdit(c: Continent) {
    setEditingId(c.id);
    setFormName(c.name);
    setFormDescription(c.description);
    setFormError("");
    setFormOpen(true);
  }

  async function handleSave() {
    setFormError("");
    if (!formName.trim() || !formDescription.trim()) {
      setFormError("Preencha todos os campos");
      return;
    }
    setSaving(true);
    const body = { name: formName.trim(), description: formDescription.trim() };
    const res = editingId
      ? await apiFetch(`/api/continents/${editingId}`, { method: "PUT", body: JSON.stringify(body) })
      : await apiFetch("/api/continents", { method: "POST", body: JSON.stringify(body) });
    setSaving(false);
    if (!res) return;
    if (res.error) {
      setFormError(typeof res.error === "string" ? res.error : "Erro ao salvar");
      return;
    }
    setFormOpen(false);
    toast.success(editingId ? "Continente atualizado" : "Continente criado");
    load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/continents/${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res === undefined || res?.success) {
      setDeleteTarget(null);
      toast.success("Continente excluído");
      load();
      return;
    }
    if (res?.error) { toast.error(res.error); return; }
  }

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
        <h1 className="text-2xl font-bold text-gray-900">Continentes</h1>
        <Button onClick={openCreate}><Plus size={18} /> Novo</Button>
      </div>

      {continents.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
            <Globe size={48} />
            <p className="text-lg font-medium">Nenhum continente cadastrado</p>
            <Button onClick={openCreate}>Criar primeiro</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {continents.map((c) => (
            <Card key={c.id}>
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => router.push(`/countries?continentId=${c.id}`)}
                  className="group min-w-0 flex-1 text-left"
                >
                  <p className="flex items-center gap-1 truncate font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {c.name}
                    <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-gray-500">{c.description}</p>
                  <p className="mt-2 text-xs text-gray-400">
                    {c._count?.countries ?? 0} país(es)
                  </p>
                </button>

                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                      <MoreHorizontal size={18} />
                    </button>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={4}
                      className="z-50 w-40 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg"
                    >
                      <DropdownMenu.Item asChild>
                        <button
                          onClick={() => openEdit(c)}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Pencil size={15} />
                          Editar
                        </button>
                      </DropdownMenu.Item>
                      <DropdownMenu.Item asChild>
                        <button
                          onClick={() => setDeleteTarget(c)}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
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

      <Dialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editingId ? "Editar continente" : "Novo continente"}
        description="Defina o nome e a descrição do continente."
      >
        <div className="space-y-4">
          <Input label="Nome" placeholder="Ex: América do Sul" value={formName} onChange={(e) => setFormName(e.target.value)} />
          <Input label="Descrição" placeholder="Descrição do continente" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} />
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
        title="Excluir continente"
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
