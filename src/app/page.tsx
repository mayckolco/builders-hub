import { Hero } from "@/components/landing/hero"
import { Features } from "@/components/landing/features"
import { CTA } from "@/components/landing/cta"

export default function HomePage() {
  return (
    <div className="container mx-auto px-4">
      <Hero />
      <Features />
      <CTA />
    </div>
  )
}
