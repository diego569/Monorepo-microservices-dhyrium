import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import "@/app/globals.css"
import { Providers } from "@/providers"
import { AppShell } from "@/components/shared/layouts/app-shell"
import { AuthSessionBootstrap } from "@/features/auth/components/auth-session-bootstrap"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
})

export const metadata: Metadata = {
  title: "Ecosistema SIGET - App Launcher",
  description: "Sistema de asignacion de tareas y gestion de microservicios SIGET",
}

export const viewport: Viewport = {
  themeColor: "#001A4B",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Providers>
          <AuthSessionBootstrap />
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  )
}
