import Link from "next/link"
import { Button } from "@/components/ui/button"

interface HeroProps {
  publishedCount: number
  registrationOpen: boolean
}

export function Hero({ publishedCount, registrationOpen }: HeroProps) {
  return (
    <section className="py-24 text-center space-y-6">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          El directorio de{" "}
          <span className="underline decoration-wavy">AI Builders</span>
          <br />
          en Latinoamérica
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          Conecta con los mejores constructores de inteligencia artificial de la región. Encuentra
          talento, proyectos y oportunidades en un solo lugar.
        </p>
        {publishedCount > 0 && (
          <p className="text-sm text-muted-foreground">
            {publishedCount} builder{publishedCount !== 1 ? "s" : ""} en el directorio
          </p>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/builders">
          <Button size="lg">Explorar directorio</Button>
        </Link>
        {registrationOpen ? (
          <Link href="/register">
            <Button size="lg" variant="outline">
              Añadir mi perfil
            </Button>
          </Link>
        ) : (
          <Link href="/launch">
            <Button size="lg" variant="outline">
              Solicitar invitación
            </Button>
          </Link>
        )}
      </div>
    </section>
  )
}
