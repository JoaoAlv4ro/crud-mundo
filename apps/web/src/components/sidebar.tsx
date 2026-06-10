"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, MapPin, Building2 } from "lucide-react";

const links = [
  { href: "/continents", label: "Continentes", icon: Globe },
  { href: "/countries", label: "Países", icon: MapPin },
  { href: "/cities", label: "Cidades", icon: Building2 },
];

type SidebarProps = {
  open: boolean;
};

export function Sidebar({ open }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`border-r border-gray-200 bg-white overflow-hidden transition-all duration-200 ${
        open ? "w-56" : "w-0"
      }`}
    >
      <div className="w-56 p-4">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Cadastros
        </p>
        <div className="flex flex-col gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
