"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { uploadProjectImage } from "@/lib/supabase/storage"
import { Upload, X } from "lucide-react"

interface ProjectImageUploadProps {
  userId: string
  value: string
  onChange: (url: string) => void
}

export function ProjectImageUpload({ userId, value, onChange }: ProjectImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Solo se permiten imágenes")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen no puede superar 5MB")
      return
    }

    setError(null)
    setUploading(true)
    try {
      const url = await uploadProjectImage(file, userId)
      onChange(url)
    } catch {
      setError("Error al subir la imagen. Intenta de nuevo.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      {value && (
        <div className="relative h-32 w-full overflow-hidden rounded-md bg-muted">
          <Image src={value} alt="Imagen del proyecto" fill className="object-cover" sizes="400px" />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          <Upload className="mr-1 h-3 w-3" />
          {uploading ? "Subiendo..." : "Subir imagen"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")} className="gap-1">
            <X className="h-3 w-3" />
            Quitar
          </Button>
        )}
      </div>
      <div className="space-y-1">
        <label className="text-sm text-muted-foreground">O pega una URL de imagen</label>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
        }}
      />
    </div>
  )
}
