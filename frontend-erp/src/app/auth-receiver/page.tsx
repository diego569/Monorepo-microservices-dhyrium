import { Suspense } from "react"
import { AuthReceiverHandler } from "@/features/auth/components/auth-receiver-handler"

export default function AuthReceiverPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-8 py-14">
      <Suspense
        fallback={
          <div className="max-w-xl rounded-xl border border-border bg-card p-8 text-center">
            <h1 className="text-2xl font-semibold text-card-foreground">Iniciando sesion</h1>
            <p className="mt-3 text-sm text-muted-foreground">Procesando token recibido...</p>
          </div>
        }
      >
        <AuthReceiverHandler />
      </Suspense>
    </main>
  )
}
