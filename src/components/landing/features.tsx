import { Search, Users, Zap } from "lucide-react"

const FEATURES = [
  {
    icon: Search,
    title: "Búsqueda inteligente",
    description:
      "Filtra por país, especialidad, herramientas y disponibilidad para encontrar exactamente el talento que necesitas.",
  },
  {
    icon: Users,
    title: "Comunidad curada",
    description:
      "Todos los perfiles son revisados antes de publicarse. Solo builders reales trabajando en proyectos de IA.",
  },
  {
    icon: Zap,
    title: "Siempre actualizado",
    description:
      "Sistema de confirmación de estado cada 45 días para garantizar que los perfiles reflejan la disponibilidad real.",
  },
]

export function Features() {
  return (
    <section className="py-16 border-t">
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div key={title} className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
