import type { LucideIcon } from "lucide-react"
import {
  Building2,
  CalendarDays,
  ClipboardList,
  HelpCircle,
  Home,
  LayoutGrid,
  LogOut,
  Network,
  PlayCircle,
  ShieldCheck,
  UserCircle,
  Users,
} from "lucide-react"

const LEGACY_ERP_URL = process.env.NEXT_PUBLIC_LEGACY_ERP_URL ?? "http://legacy-erp.local"

export type NavItem = {
  icon: LucideIcon
  label: string
  href: string
  active?: boolean
}

export type QuickApp = {
  title: string
  icon: LucideIcon
  href: string
  colorClassName: string
  bgClassName: string
  badge?: string
  isExternal?: boolean
}

export const topNavItems: NavItem[] = [
  { icon: Home, label: "Inicio", href: "/", active: true },
  { icon: ClipboardList, label: "Expedientes", href: LEGACY_ERP_URL },
  { icon: Network, label: "Organizacion", href: "/org" },
  { icon: ShieldCheck, label: "Directivas", href: "#" },
  { icon: CalendarDays, label: "Reuniones", href: "/meetings" },
  { icon: UserCircle, label: "Perfil", href: "#" },
  { icon: PlayCircle, label: "Tutoriales", href: "#" },
]

export const bottomNavItems: NavItem[] = [
  { icon: HelpCircle, label: "Ayuda", href: "#" },
  { icon: LogOut, label: "Cerrar Sesion", href: "#" },
]

export const quickApps: QuickApp[] = [
  {
    title: "Organizacion y Talento",
    icon: Network,
    href: "/org",
    colorClassName: "text-[#F59E0B]",
    bgClassName: "bg-[#F59E0B]/10",
    badge: "Nuevo",
  },
  {
    title: "Gestor de Reuniones",
    icon: CalendarDays,
    href: "/meetings",
    colorClassName: "text-[#10B981]",
    bgClassName: "bg-[#10B981]/10",
    badge: "Proximamente",
  },
  {
    title: "Gestion de Expedientes",
    icon: Building2,
    href: LEGACY_ERP_URL,
    colorClassName: "text-[#6B7280]",
    bgClassName: "bg-[#6B7280]/15",
    badge: "Legacy",
    isExternal: true,
  },
]

export const currentUser = {
  initials: "DA",
  name: "Diego Adolfo",
}

export const appTitle = "Ecosistema SIGET"
export const appSwitcherIcon = LayoutGrid
