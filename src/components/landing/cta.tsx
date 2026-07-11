import Link from "next/link"
import { Button } from "@/components/ui/button"

interface CTAProps {
  registrationOpen?: boolean
}

export function CTA({ registrationOpen = true }: CTAProps) {
  return (
    <section className="py-16 border-t text-center space-y-4">
      <h2 className="text-2xl font-bold">Eres un AI Builder en LATAM?</h2>
      <p className="text-muted-foreground max-w-md mx-auto">
        Crea tu perfil gratuito, muestra tus proyectos y conecta con oportunidades en la región.
      </p>
      {registrationOpen ? (
        <Link href="/register">
          <Button size="lg">Crear mi perfil gratis</Button>
        </Link>
      ) : (
        <Link href="/register?ref=seed">
          <Button size="lg">Tengo invitación</Button>
        </Link>
      )}
    </section>
  )
}
