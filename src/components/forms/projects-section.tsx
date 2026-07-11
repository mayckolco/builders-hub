"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ProjectForm } from "@/components/forms/project-form"
import type { Project } from "@/types/project"
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react"

interface ProjectsSectionProps {
  projects: Project[]
  userId: string
}

export function ProjectsSection({ projects: initialProjects, userId }: ProjectsSectionProps) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function handleSuccess() {
    setDialogOpen(false)
    setEditingProject(undefined)
    router.refresh()
  }

  function openCreate() {
    setEditingProject(undefined)
    setDialogOpen(true)
  }

  function openEdit(project: Project) {
    setEditingProject(project)
    setDialogOpen(true)
  }

  async function handleDelete(projectId: string) {
    if (!confirm("¿Eliminar este proyecto?")) return

    setDeletingId(projectId)
    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" })
      if (!res.ok) return
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
      router.refresh()
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Proyectos</h2>
          <p className="text-sm text-muted-foreground">
            Agrega al menos un proyecto para que tu perfil se considere completo.
          </p>
        </div>
        <Button type="button" size="sm" onClick={openCreate} className="gap-1 shrink-0">
          <Plus className="h-4 w-4" />
          Agregar
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Aún no tienes proyectos. Muestra lo que has construido con IA.
            </p>
            <Button type="button" variant="outline" onClick={openCreate} className="gap-1">
              <Plus className="h-4 w-4" />
              Agregar primer proyecto
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden">
              <CardContent className="flex gap-4 p-4">
                {project.imageUrl && (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Image
                      src={project.imageUrl}
                      alt={project.title}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium leading-tight">{project.title}</h3>
                    <div className="flex shrink-0 gap-1">
                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground p-1"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(project)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(project.id)}
                        disabled={deletingId === project.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {project.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                  )}
                  {project.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {project.tags.slice(0, 4).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingProject(undefined)
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProject ? "Editar proyecto" : "Nuevo proyecto"}</DialogTitle>
            <DialogDescription>
              Comparte un proyecto real que demuestre lo que sabes hacer con IA.
            </DialogDescription>
          </DialogHeader>
          <ProjectForm
            userId={userId}
            project={editingProject}
            onSuccess={handleSuccess}
            onCancel={() => {
              setDialogOpen(false)
              setEditingProject(undefined)
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  )
}
