"use client"

import { useForm, Controller, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ImageUpload } from "./image-upload"
import {
  COUNTRIES,
  SPECIALTIES,
  TOOLS,
  INDUSTRIES,
  LANGUAGES,
  SENIORITY_LEVELS,
  AVAILABILITY_OPTIONS,
  LABORAL_STATUS_OPTIONS,
  MODALITY_OPTIONS,
} from "@/constants/filters"
import { useState } from "react"
import { useRouter } from "next/navigation"

const urlOrEmpty = z
  .string()
  .refine((v) => !v || /^https?:\/\//.test(v), { message: "URL inválida" })

const schema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  headline: z.string().min(5, "Titular requerido").max(120),
  bio: z.string().max(600),
  photoUrl: z.string(),
  city: z.string(),
  country: z.string().min(1, "País requerido"),
  languages: z.array(z.string()).min(1, "Selecciona al menos un idioma"),
  industries: z.array(z.string()).min(1, "Selecciona al menos una industria"),
  specialties: z.array(z.string()).min(1, "Selecciona al menos una especialidad"),
  tools: z.array(z.string()).min(1, "Selecciona al menos una herramienta"),
  seniority: z.enum(["Junior", "Mid", "Senior", "Expert"]),
  availability: z.enum(["Freelance", "Full-time", "Consultoría", "Mentoría"]),
  modality: z.enum(["Remoto", "Presencial", "Híbrido", ""]),
  laboralStatus: z.enum([
    "Disponible para freelance",
    "Buscando trabajo",
    "Abierto a conversar",
    "No disponible",
  ]),
  linkedinUrl: urlOrEmpty,
  twitterUrl: urlOrEmpty,
  githubUrl: urlOrEmpty,
  websiteUrl: urlOrEmpty,
})

export type BuilderProfileFormValues = z.infer<typeof schema>

const EMPTY_DEFAULTS: BuilderProfileFormValues = {
  name: "",
  headline: "",
  bio: "",
  photoUrl: "",
  city: "",
  country: "",
  languages: [],
  industries: [],
  specialties: [],
  tools: [],
  seniority: "Mid",
  availability: "Freelance",
  modality: "",
  laboralStatus: "Abierto a conversar",
  linkedinUrl: "",
  twitterUrl: "",
  githubUrl: "",
  websiteUrl: "",
}

interface BuilderProfileFormProps {
  userId: string
  builderId?: string
  defaultValues?: Partial<BuilderProfileFormValues>
  mode: "create" | "edit"
}

export function BuilderProfileForm({
  userId,
  builderId,
  defaultValues,
  mode,
}: BuilderProfileFormProps) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BuilderProfileFormValues>({
    resolver: zodResolver(schema) as Resolver<BuilderProfileFormValues>,
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  })

  const photoUrl = watch("photoUrl")
  const selectedLanguages = watch("languages")
  const selectedIndustries = watch("industries")
  const selectedSpecialties = watch("specialties")
  const selectedTools = watch("tools")

  type MultiField = "languages" | "industries" | "specialties" | "tools"

  function toggleMultiSelect(field: MultiField, value: string) {
    const current = watch(field)
    const next = current.includes(value)
      ? current.filter((v: string) => v !== value)
      : [...current, value]
    setValue(field, next)
  }

  async function onSubmit(values: BuilderProfileFormValues) {
    setSaving(true)
    setServerError(null)

    try {
      const url = mode === "create" ? "/api/builders" : `/api/builders/${builderId}`
      const method = mode === "create" ? "POST" : "PATCH"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })

      const data = await res.json()

      if (!res.ok) {
        setServerError(data.error ?? "Error al guardar el perfil")
        return
      }

      router.push("/dashboard")
      router.refresh()
    } catch {
      setServerError("Error de conexión. Intenta de nuevo.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Foto de perfil</h2>
        <ImageUpload
          userId={userId}
          value={photoUrl}
          onChange={(url) => setValue("photoUrl", url)}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Información básica</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-medium">Nombre completo *</label>
            <Input {...register("name")} placeholder="Tu nombre" />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">País *</label>
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona tu país" />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.country && (
              <p className="text-sm text-destructive">{errors.country.message}</p>
            )}
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Ciudad</label>
          <Input {...register("city")} placeholder="Tu ciudad" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Titular profesional *</label>
          <Input
            {...register("headline")}
            placeholder="Ej: AI Engineer | LLMs & Agentes"
          />
          {errors.headline && (
            <p className="text-sm text-destructive">{errors.headline.message}</p>
          )}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Bio</label>
          <textarea
            {...register("bio")}
            rows={4}
            placeholder="Cuéntanos sobre ti..."
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          />
          {errors.bio && (
            <p className="text-sm text-destructive">{errors.bio.message}</p>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Idiomas *</h2>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => toggleMultiSelect("languages", l)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selectedLanguages.includes(l)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-input hover:bg-muted"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        {errors.languages && (
          <p className="text-sm text-destructive">{errors.languages.message}</p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Industrias *</h2>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => toggleMultiSelect("industries", i)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selectedIndustries.includes(i)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-input hover:bg-muted"
              }`}
            >
              {i}
            </button>
          ))}
        </div>
        {errors.industries && (
          <p className="text-sm text-destructive">{errors.industries.message}</p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Especialidades *</h2>
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleMultiSelect("specialties", s)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selectedSpecialties.includes(s)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-input hover:bg-muted"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        {errors.specialties && (
          <p className="text-sm text-destructive">{errors.specialties.message}</p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Herramientas *</h2>
        <div className="flex flex-wrap gap-2">
          {TOOLS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleMultiSelect("tools", t)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selectedTools.includes(t)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-input hover:bg-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        {errors.tools && (
          <p className="text-sm text-destructive">{errors.tools.message}</p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Perfil profesional</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Seniority</label>
            <Controller
              name="seniority"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v ?? field.value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SENIORITY_LEVELS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Disponibilidad</label>
            <Controller
              name="availability"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v ?? field.value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABILITY_OPTIONS.map((a) => (
                      <SelectItem key={a} value={a}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Estado laboral</label>
            <Controller
              name="laboralStatus"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v ?? field.value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LABORAL_STATUS_OPTIONS.map((l) => (
                      <SelectItem key={l} value={l}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Modalidad</label>
            <Controller
              name="modality"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || "__none__"}
                  onValueChange={(v) => field.onChange(v === "__none__" || !v ? "" : v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sin especificar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Sin especificar</SelectItem>
                    {MODALITY_OPTIONS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-medium">LinkedIn</label>
            <Input {...register("linkedinUrl")} placeholder="https://linkedin.com/in/..." />
            {errors.linkedinUrl && (
              <p className="text-sm text-destructive">{errors.linkedinUrl.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Twitter / X</label>
            <Input {...register("twitterUrl")} placeholder="https://twitter.com/..." />
            {errors.twitterUrl && (
              <p className="text-sm text-destructive">{errors.twitterUrl.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">GitHub</label>
            <Input {...register("githubUrl")} placeholder="https://github.com/..." />
            {errors.githubUrl && (
              <p className="text-sm text-destructive">{errors.githubUrl.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Sitio web</label>
            <Input {...register("websiteUrl")} placeholder="https://..." />
            {errors.websiteUrl && (
              <p className="text-sm text-destructive">{errors.websiteUrl.message}</p>
            )}
          </div>
        </div>
      </section>

      {serverError && (
        <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2">
          {serverError}
        </p>
      )}

      <Button type="submit" disabled={saving} className="w-full sm:w-auto">
        {saving ? "Guardando..." : mode === "create" ? "Crear perfil" : "Guardar cambios"}
      </Button>
    </form>
  )
}
