"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, Mail, Lock, Eye, EyeOff, UserPlus, ShieldCheck } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Card } from "@repo/ui/card";
import { apiFetch } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) router.push("/dashboard");
  }, [router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Preencha o nome");
      return;
    }
    if (!email.trim()) {
      toast.error("Preencha o email");
      return;
    }
    if (!password.trim()) {
      toast.error("Preencha a senha");
      return;
    }
    if (!confirmPassword.trim()) {
      toast.error("Confirme a senha");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Senhas não conferem");
      return;
    }

    setLoading(true);

    const data = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });

    setLoading(false);
    if (!data) return;
    if (data.error) {
      toast.error(typeof data.error === "string" ? data.error : "Erro ao cadastrar");
      return;
    }

    toast.success("Conta criada com sucesso!");
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Criar conta</h1>
            <p className="mt-1 text-sm text-gray-500">
              Preencha os dados para se cadastrar
            </p>
          </div>

          <Input
            label="Nome"
            placeholder="Seu nome"
            icon={<User size={16} />}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label="Email"
            type="email"
            placeholder="seu@email.com"
            icon={<Mail size={16} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Senha"
            type={showPassword ? "text" : "password"}
            placeholder="Mínimo 6 caracteres"
            icon={<Lock size={16} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 hover:cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />

          <Input
            label="Confirmar senha"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Repita a senha"
            icon={<ShieldCheck size={16} />}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-gray-400 hover:text-gray-600 hover:cursor-pointer"
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />

          <Button type="submit" className="w-full" disabled={loading}>
            <UserPlus size={16} />
            {loading ? "Cadastrando..." : "Cadastrar"}
          </Button>

          <p className="text-center text-sm text-gray-500">
            Já tem conta?{" "}
            <Link
              href="/login"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Entrar
            </Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
