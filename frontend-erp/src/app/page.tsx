import { Building2, CalendarDays, Network } from "lucide-react"
import { AppModuleCard } from "@/components/shared/cards/app-module-card"

const LEGACY_ERP_URL = process.env.NEXT_PUBLIC_LEGACY_ERP_URL ?? "http://legacy-erp.local"

const modules = [
  {
    title: "Organizacion y Talento",
    description:
      "Organigramas, gestion del talento humano y estructura organizacional con vista historica.",
    icon: <Network className="h-8 w-8 text-[#F59E0B]" />,
    iconBgColor: "bg-[#F59E0B]/10",
    badge: {
      label: "Nuevo",
      variant: "secondary" as const,
      className: "border-transparent bg-[#F59E0B]/10 text-[#F59E0B]",
    },
    href: "/org",
  },
  {
    title: "Gestor de Reuniones",
    description:
      "Planificacion y seguimiento de reuniones intergerenciales. Disponible en la siguiente fase.",
    icon: <CalendarDays className="h-8 w-8 text-[#10B981]" />,
    iconBgColor: "bg-[#10B981]/10",
    badge: {
      label: "Proximamente",
      variant: "default" as const,
      className: "border-transparent bg-secondary text-secondary-foreground",
    },
    href: "/meetings",
  },
  {
    title: "Gestion de Expedientes (ERP Core)",
    description:
      "Acceso al sistema legacy para expedientes tecnicos mientras avanza la migracion por strangler.",
    icon: <Building2 className="h-8 w-8 text-[#6B7280]" />,
    iconBgColor: "bg-[#6B7280]/15",
    badge: {
      label: "Legacy",
      variant: "outline" as const,
      className: "border-[#6B7280]/50 bg-[#6B7280]/10 text-[#6B7280]",
    },
    href: LEGACY_ERP_URL,
    isExternal: true,
  },
]

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center px-8 py-12">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-bold tracking-tight text-primary">
          {"Hola, "}
          <span className="text-secondary">Diego Adolfo</span>
        </h2>
        <p className="mt-3 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground">
          Bienvenido al Ecosistema SIGET. Selecciona un modulo para comenzar a
          trabajar con las herramientas de gestion de tu equipo.
        </p>
      </div>

      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => (
          <AppModuleCard key={mod.title} {...mod} />
        ))}
      </div>
    </main>
  )
}
