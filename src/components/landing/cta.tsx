import Link from "next/link"
import { Button } from "@/components/ui/button"

export function CTA() {
  return (
    <section className="py-16 border-t text-center space-y-4">
      <h2 className="text-2xl font-bold">Eres un AI Builder en LATAM?</h2>
      <p className="text-muted-foreground max-w-md mx-auto">
        Crea tu perfil gratuito, muestra tus proyectos y conecta con oportunidades en la región.
      </p>
      <Link href="/register">
        <Button size="lg">Crear mi perfil gratis</Button>
      </Link>
    </section>
  )
}
