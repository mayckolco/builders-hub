import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { LaboralStatus } from "@/types/builder"

const STATUS_CONFIG: Record<LaboralStatus, { label: string; className: string }> = {
  "Disponible para freelance": {
    label: "Disponible para freelance",
    className: "bg-green-100 text-green-800 border-green-200",
  },
  "Buscando trabajo": {
    label: "Buscando trabajo",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  "Abierto a conversar": {
    label: "Abierto a conversar",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  "No disponible": {
    label: "No disponible",
    className: "bg-gray-100 text-gray-600 border-gray-200",
  },
  "Status sin actualizar": {
    label: "Sin actualizar",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
}

interface StatusBadgeProps {
  status: LaboralStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG["No disponible"]
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", config.className)}>
      {config.label}
    </Badge>
  )
}
