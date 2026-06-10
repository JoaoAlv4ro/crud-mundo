"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <>
      <Navbar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <div className="flex min-h-[calc(100vh-3.5rem)]">
        <Sidebar open={sidebarOpen} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </>
  );
}
