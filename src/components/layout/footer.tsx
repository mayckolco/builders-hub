import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t py-8 mt-auto">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Builders Hub. Directorio de AI Builders en Latinoamérica.</p>
        <div className="flex gap-4">
          <Link href="/builders" className="hover:underline">
            Builders
          </Link>
          <Link href="/eventos" className="hover:underline">
            Eventos
          </Link>
          <Link href="/register" className="hover:underline">
            Unirme
          </Link>
        </div>
      </div>
    </footer>
  )
}
