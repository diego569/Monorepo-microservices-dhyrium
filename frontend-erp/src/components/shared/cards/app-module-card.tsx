"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ExternalLink } from "lucide-react"

interface AppModuleCardProps {
  title: string
  description: string
  icon: ReactNode
  iconBgColor: string
  badge?: {
    label: string
    variant: "default" | "secondary" | "outline"
    className?: string
  }
  href: string
  isExternal?: boolean
}

export function AppModuleCard({
  title,
  description,
  icon,
  iconBgColor,
  badge,
  href,
  isExternal,
}: AppModuleCardProps) {
  const content = (
    <Card className="group relative cursor-pointer border-transparent bg-card py-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-lg hover:shadow-secondary/10">
      <CardContent className="flex flex-col items-center px-6 py-8 text-center">
        {badge ? (
          <div className="absolute right-3 top-3">
            <Badge variant={badge.variant} className={badge.className}>
              {badge.label}
            </Badge>
          </div>
        ) : null}

        <div
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${iconBgColor} transition-transform duration-300 group-hover:scale-110`}
        >
          {icon}
        </div>

        <h3 className="mb-2 text-base font-semibold text-card-foreground">{title}</h3>

        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>

        {isExternal ? (
          <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground/70 transition-colors group-hover:text-secondary">
            <ExternalLink className="h-3 w-3" />
            <span>Sistema legacy</span>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )

  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    )
  }

  return <Link href={href}>{content}</Link>
}
