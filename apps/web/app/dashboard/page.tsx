"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, User, Mail, Shield, Loader2 } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Dialog } from "@repo/ui/dialog";
import { apiFetch } from "@/lib/api";
import { removeToken } from "@/lib/auth";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  useEffect(() => {
    apiFetch("/api/auth/me").then((data) => {
      if (!data) return;
      if (data.error) {
        removeToken();
        router.push("/login");
        return;
      }
      setUser(data);
    });
  }, [router]);

  function handleLogout() {
    removeToken();
    router.push("/login");
  }

  function confirmLogout() {
    setShowLogoutDialog(false);
    removeToken();
    router.push("/login");
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-gray-500">
        <Loader2 size={20} className="animate-spin" />
        <span>Carregando...</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <div className="space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-blue-100">
              <User className="text-blue-600" size={28} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Bem-vindo, {user.name}!
            </p>
          </div>

          <div className="space-y-3 rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <Mail className="text-gray-400" size={18} />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-900">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="text-gray-400" size={18} />
              <div>
                <p className="text-xs text-gray-500">Role</p>
                <p className="text-sm font-medium text-gray-900">
                  {user.role}
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="danger"
            className="w-full"
            onClick={() => setShowLogoutDialog(true)}
          >
            <LogOut size={18} />
            Sair
          </Button>
        </div>

        <Dialog
          open={showLogoutDialog}
          onOpenChange={setShowLogoutDialog}
          title="Sair da conta"
          description="Tem certeza que deseja sair? Você precisará fazer login novamente."
        >
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowLogoutDialog(false)}
            >
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmLogout}>
              <LogOut size={18} />
              Sair
            </Button>
          </div>
        </Dialog>
      </Card>
    </div>
  );
}
