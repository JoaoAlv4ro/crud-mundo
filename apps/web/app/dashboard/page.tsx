"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { removeToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

type User = {
    id: string;
    name: string;
    email: string;
    role: string;
};

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);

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

    if (!user) return <p>Carregando...</p>;

    return (
        <div>
            <h1>Dashboard</h1>
            <p>Bem-vindo, {user.name}!</p>
            <p>Email: {user.email}</p>
            <button onClick={handleLogout}>Sair</button>
        </div>
    );
}
