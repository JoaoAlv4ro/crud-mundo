import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import CountriesContent from "./content";

export default function CountriesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center gap-2 py-20 text-gray-500">
        <Loader2 size={20} className="animate-spin" />
        <span>Carregando...</span>
      </div>
    }>
      <CountriesContent />
    </Suspense>
  );
}
