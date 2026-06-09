import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";
import { Button } from "@repo/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white">
        CM
      </div>
      <h1 className="text-4xl font-bold tracking-tight text-gray-900">
        Crud Mundo
      </h1>
      <p className="mt-3 max-w-sm text-gray-500">
        Gerencie seus dados com segurança. Faça login ou crie sua conta para
        começar.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/login">
          <Button variant="primary" size="lg">
            Entrar
            <ArrowRight size={18} />
          </Button>
        </Link>
        <Link href="/register">
          <Button variant="outline" size="lg">
            <UserPlus size={18} />
            Cadastrar
          </Button>
        </Link>
      </div>
    </div>
  );
}
