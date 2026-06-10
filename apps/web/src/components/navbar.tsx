"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PanelLeftClose, PanelLeft, LogOut, Mail, Shield, Loader2 } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { removeToken } from "@/lib/auth";

type UserData = {
  id: string;
  name: string;
  email: string;
  role: string;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  const last = parts[parts.length - 1] ?? first;
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  return (first[0] ?? "") + (last[0] ?? "").toUpperCase();
}

type NavbarProps = {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
};

export function Navbar({ sidebarOpen, onToggleSidebar }: NavbarProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    apiFetch("/api/auth/me").then((data) => {
      if (data && !data.error) setUser(data);
    });
  }, []);

  function handleLogout() {
    removeToken();
    toast.success("Sessão encerrada");
    router.push("/login");
  }

  return (
    <nav className="sticky top-0 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSidebar}
            className="cursor-pointer rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
          </button>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
          >
            Home
          </Link>
        </div>

        {user ? (
          <DropdownMenu.Root open={open} onOpenChange={setOpen}>
            <DropdownMenu.Trigger asChild>
              <button className="cursor-pointer flex size-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 hover:bg-blue-200 transition-colors focus:outline-none">
                {getInitials(user.name)}
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
              >
                <div className="px-3 py-2">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                      {getInitials(user.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium text-gray-900">{user.name}</p>
                      <p className="truncate text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </div>

                <DropdownMenu.Separator className="my-1 h-px bg-gray-200" />

                <div className="space-y-1 px-3 py-2 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield size={14} />
                    <span>{user.role}</span>
                  </div>
                </div>

                <DropdownMenu.Separator className="my-1 h-px bg-gray-200" />

                <DropdownMenu.Item asChild>
                  <button
                    onClick={handleLogout}
                    className="cursor-pointer flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Sair
                  </button>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        ) : (
          <div className="flex size-9 items-center justify-center">
            <Loader2 size={16} className="animate-spin text-gray-400" />
          </div>
        )}
      </div>
    </nav>
  );
}
