"use client"

import { Button } from "@/components/ui/button"
import { Link, AtSign, GitFork, Globe } from "lucide-react"
import type { Builder } from "@/types/builder"

type ContactType = "linkedin" | "twitter" | "github" | "website"

interface ContactButtonProps {
  builderId: string
  url: string
  type: ContactType
}

const CONTACT_CONFIG: Record<
  ContactType,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  linkedin: { label: "LinkedIn", Icon: Link },
  twitter: { label: "Twitter / X", Icon: AtSign },
  github: { label: "GitHub", Icon: GitFork },
  website: { label: "Sitio web", Icon: Globe },
}

function ContactButton({ builderId, url, type }: ContactButtonProps) {
  const { label, Icon } = CONTACT_CONFIG[type]

  async function handleClick() {
    await fetch("/api/contact-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ builderId, contactType: type }),
    }).catch(() => null)

    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} className="gap-2">
      <Icon className="h-4 w-4" />
      {label}
    </Button>
  )
}

interface ProfileContactButtonsProps {
  builder: Builder
}

export function ProfileContactButtons({ builder }: ProfileContactButtonsProps) {
  const links: { type: ContactType; url: string }[] = [
    { type: "linkedin" as const, url: builder.linkedinUrl },
    { type: "twitter" as const, url: builder.twitterUrl },
    { type: "github" as const, url: builder.githubUrl },
    { type: "website" as const, url: builder.websiteUrl },
  ].filter((l) => !!l.url)

  if (links.length === 0) return null

  return (
    <div className="flex flex-wrap gap-3">
      {links.map(({ type, url }) => (
        <ContactButton key={type} builderId={builder.id} url={url} type={type} />
      ))}
    </div>
  )
}
