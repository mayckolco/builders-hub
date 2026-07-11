import { BadgeCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface VerifiedBadgeProps {
  className?: string
}

export function VerifiedBadge({ className }: VerifiedBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 bg-sky-50 text-sky-700 border-sky-200 text-xs font-medium",
        className,
      )}
    >
      <BadgeCheck className="h-3 w-3" />
      Verified
    </Badge>
  )
}
