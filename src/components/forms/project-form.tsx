"use client"

import { useForm, Controller, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ProjectImageUpload } from "./project-image-upload"
import { TOOLS } from "@/constants/filters"
import { useState } from "react"
import type { Project } from "@/types/project"

const urlOrEmpty = z
  .string()
  .refine((v) => !v || /^https?:\/\//.test(v), { message: "URL inválida" })

const schema = z.object({
  title: z.string().min(2, "Nombre requerido").max(80),
  description: z.string().min(10, "Describe tu proyecto (mín. 10 caracteres)").max(600),
  url: urlOrEmpty,
  githubUrl: urlOrEmpty,
  imageUrl: z.string(),
  tags: z.array(z.string()).min(1, "Selecciona al menos una herramienta/stack"),
  year: z
    .string()
    .refine((v) => !v || (/^\d{4}$/.test(v) && Number(v) >= 2000 && Number(v) <= 2100), {
      message: "Año inválido",
    }),
})

export type ProjectFormValues = z.infer<typeof schema>

const EMPTY_DEFAULTS: ProjectFormValues = {
  title: "",
  description: "",
  url: "",
  githubUrl: "",
  imageUrl: "",
  tags: [],
  year: "",
}

function projectToFormValues(project: Project): ProjectFormValues {
  return {
    title: project.title,
    description: project.description,
    url: project.url,
    githubUrl: "",
    imageUrl: project.imageUrl,
    tags: project.tags,
    year: project.year ? String(project.year) : "",
  }
}

function buildDescription(description: string, githubUrl: string): string {
  if (!githubUrl) return description
  const githubLine = `GitHub: ${githubUrl}`
  if (description.includes(githubUrl)) return description
  return description.trim() ? `${description.trim()}\n\n${githubLine}` : githubLine
}

interface ProjectFormProps {
  userId: string
  project?: Project
  onSuccess: () => void
  onCancel: () => void
}

export function ProjectForm({ userId, project, onSuccess, onCancel }: ProjectFormProps) {
  const [serverError, setServerError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(project)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(schema) as Resolver<ProjectFormValues>,
    defaultValues: project ? projectToFormValues(project) : EMPTY_DEFAULTS,
  })

  const selectedTags = watch("tags")

  function toggleTag(value: string) {
    const next = selectedTags.includes(value)
      ? selectedTags.filter((v) => v !== value)
      : [...selectedTags, value]
    setValue("tags", next)
  }

  async function onSubmit(values: ProjectFormValues) {
    setSaving(true)
    setServerError(null)

    const payload = {
      title: values.title,
      description: buildDescription(values.description, values.githubUrl),
      url: values.url,
      imageUrl: values.imageUrl,
      tags: values.tags,
      year: values.year ? Number(values.year) : null,
    }

    try {
      const url = isEdit ? `/api/projects/${project!.id}` : "/api/projects"
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        setServerError(data.error ?? "Error al guardar el proyecto")
        return
      }

      onSuccess()
    } catch {
      setServerError("Error de conexión. Intenta de nuevo.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium">Nombre del proyecto *</label>
        <Input {...register("title")} placeholder="Ej: AI Assistant para ventas" />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Descripción *</label>
        <textarea
          {...register("description")}
          rows={4}
          placeholder="¿Qué construiste y qué problema resuelve?"
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium">Demo / sitio web</label>
          <Input {...register("url")} placeholder="https://..." />
          {errors.url && <p className="text-sm text-destructive">{errors.url.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">GitHub</label>
          <Input {...register("githubUrl")} placeholder="https://github.com/..." />
          {errors.githubUrl && (
            <p className="text-sm text-destructive">{errors.githubUrl.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Año</label>
        <Input {...register("year")} placeholder="2025" className="max-w-[120px]" />
        {errors.year && <p className="text-sm text-destructive">{errors.year.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Stack / herramientas *</label>
        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
          {TOOLS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleTag(t)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selectedTags.includes(t)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-input hover:bg-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        {errors.tags && <p className="text-sm text-destructive">{errors.tags.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Imagen del proyecto</label>
        <Controller
          name="imageUrl"
          control={control}
          render={({ field }) => (
            <ProjectImageUpload userId={userId} value={field.value} onChange={field.onChange} />
          )}
        />
      </div>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2">{serverError}</p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando..." : isEdit ? "Guardar proyecto" : "Agregar proyecto"}
        </Button>
      </div>
    </form>
  )
}
