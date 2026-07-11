import type { LaboralStatus } from "@/types/builder"
import { LABORAL_STATUS_OPTIONS } from "@/constants/filters"

/** Quita emojis del status laboral de Notion (🟢 Disponible...) */
export function stripLaboralStatusEmoji(value: string): string {
  return value.replace(/^[\s\p{Extended_Pictographic}\uFE0F]+/u, "").trim()
}

const LEGACY_LABORAL_STATUS: Record<string, LaboralStatus> = {
  Disponible: "Disponible para freelance",
  "Abierto a oportunidades": "Abierto a conversar",
}

export function normalizeLaboralStatus(value: string): LaboralStatus {
  const cleaned = stripLaboralStatusEmoji(value)
  if (cleaned === "Status sin actualizar") return cleaned
  if ((LABORAL_STATUS_OPTIONS as readonly string[]).includes(cleaned)) {
    return cleaned as LaboralStatus
  }
  return LEGACY_LABORAL_STATUS[cleaned] ?? "Abierto a conversar"
}

export function toEditableLaboralStatus(
  status: LaboralStatus,
): (typeof LABORAL_STATUS_OPTIONS)[number] {
  if (status === "Status sin actualizar") return "Abierto a conversar"
  return normalizeLaboralStatus(status) as (typeof LABORAL_STATUS_OPTIONS)[number]
}
