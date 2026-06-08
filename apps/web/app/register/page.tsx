"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        const data = await apiFetch("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        });

        if (!data) return;
        if (data.error) {
            setError(typeof data.error === "string" ? data.error : "Erro ao cadastrar");
            return;
        }

        router.push("/login");
    }

    return (
        <form onSubmit={handleSubmit}>
            <h1>Cadastro</h1>
            {error && <p style={{ color: "red" }}>{error}</p>}
            <input
                placeholder="Nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
            <input
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <input
                type="password"
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit">Cadastrar</button>
            <p>
                Já tem conta? <Link href="/login">Entrar</Link>
            </p>
        </form>
    );
}
