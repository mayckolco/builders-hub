"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Copy, Share2, Link2 } from "lucide-react"

interface ShareProfileKitProps {
  slug: string
  name: string
}

export function ShareProfileKit({ slug, name }: ShareProfileKitProps) {
  const [copied, setCopied] = useState(false)
  const profilePath = `/builder/${slug}`
  const shareText = `Conoce mi perfil de AI Builder en Builders Hub — ${name}`

  function getProfileUrl() {
    return `${window.location.origin}${profilePath}`
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(getProfileUrl())
      setCopied(true)
      toast.success("Link copiado")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("No se pudo copiar el link")
    }
  }

  function shareLinkedIn() {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getProfileUrl())}`
    window.open(url, "_blank", "noopener,noreferrer")
  }

  function shareTwitter() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(getProfileUrl())}`
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="mb-6 space-y-3 rounded-lg border bg-muted/30 p-4">
      <div>
        <h2 className="font-semibold">Comparte tu perfil</h2>
        <p className="text-sm text-muted-foreground">
          Cada builder comparte su URL única para traer tráfico y nuevos registros al directorio.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={copyLink} className="gap-2">
          <Copy className="h-4 w-4" />
          {copied ? "Copiado" : "Copiar link"}
        </Button>
        <Button size="sm" variant="outline" onClick={shareLinkedIn} className="gap-2">
          <Share2 className="h-4 w-4" />
          LinkedIn
        </Button>
        <Button size="sm" variant="outline" onClick={shareTwitter} className="gap-2">
          <Link2 className="h-4 w-4" />
          X / Twitter
        </Button>
      </div>
      <p className="break-all text-xs text-muted-foreground">{profilePath}</p>
    </div>
  )
}
