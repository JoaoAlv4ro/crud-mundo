"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Loader2, Globe } from "lucide-react";
import { toast } from "sonner";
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
    if (res?.error) {
      toast.error(res.error);
      return;
    }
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
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-gray-900">{c.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-gray-500">{c.description}</p>
                  <p className="mt-2 text-xs text-gray-400">
                    {c._count?.countries ?? 0} país(es)
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                    <Pencil size={15} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(c)}>
                    <Trash2 size={15} className="text-red-500" />
                  </Button>
                </div>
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
