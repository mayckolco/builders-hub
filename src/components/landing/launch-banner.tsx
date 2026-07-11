import Link from "next/link"
import { Rocket } from "lucide-react"

interface LaunchBannerProps {
  completePublished: number
  minProfiles: number
  launchReady: boolean
}

export function LaunchBanner({
  completePublished,
  minProfiles,
  launchReady,
}: LaunchBannerProps) {
  if (launchReady) {
    return (
      <div className="border-b bg-primary/5">
        <div className="container mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-primary" />
            <span>
              <strong>Builders Hub está en vivo</strong> — {completePublished} AI Builders en el
              directorio
            </span>
          </div>
          <Link href="/launch" className="underline text-primary font-medium">
            Ver lanzamiento
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="border-b bg-amber-500/10">
      <div className="container mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
        <span>
          <strong>Beta privada:</strong> estamos curando los primeros {minProfiles} perfiles (
          {completePublished}/{minProfiles} listos)
        </span>
        <Link href="/launch" className="underline font-medium">
          Conoce el plan de lanzamiento
        </Link>
      </div>
    </div>
  )
}
