import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LATAM_COMMUNITIES, PRODUCT_HUNT_URL } from "@/constants/launch"
import { ExternalLink, Rocket } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Lanzamiento",
  description:
    "Builders Hub — el directorio de AI Builders en Latinoamérica. Lanzamiento en comunidades LatAm y Product Hunt.",
}

export default function LaunchPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16 space-y-12">
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
          <Rocket className="h-4 w-4" />
          Cold start → Launch público
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          El directorio de AI Builders en LatAm
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Estamos curando los primeros perfiles antes del lanzamiento público. Cada builder
          comparte su URL única para construir masa crítica en el ecosistema.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link href="/builders">
            <Button size="lg">Explorar directorio</Button>
          </Link>
          <Link href="/register?ref=seed">
            <Button size="lg" variant="outline">
              Crear mi perfil
            </Button>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Product Hunt</h2>
        <Card>
          <CardContent className="py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-medium">Lanzamiento en Product Hunt</p>
              <p className="text-sm text-muted-foreground mt-1">
                Apoya el launch y comparte con tu red de builders.
              </p>
            </div>
            <a href={PRODUCT_HUNT_URL} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="gap-2">
                Ver en Product Hunt
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Comunidades LatAm</h2>
        <div className="grid gap-3">
          {LATAM_COMMUNITIES.map((community) => (
            <Card key={community.name}>
              <CardContent className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{community.name}</p>
                  <p className="text-sm text-muted-foreground">{community.description}</p>
                </div>
                <a href={community.url} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="sm" className="gap-1">
                    Visitar
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-dashed p-6 text-center space-y-2">
        <h2 className="font-semibold">Kit de distribución</h2>
        <p className="text-sm text-muted-foreground">
          Publica tu perfil en LinkedIn/X con la URL{" "}
          <code className="text-xs bg-muted px-1 py-0.5 rounded">/builder/tu-slug</code>. Las OG
          cards muestran tu foto y headline automáticamente.
        </p>
        <Link href="/dashboard">
          <Button variant="link">Ir a mi dashboard para compartir</Button>
        </Link>
      </section>
    </div>
  )
}
