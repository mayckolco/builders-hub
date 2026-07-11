"use client"

import createGlobe from "cobe"
import { useCallback, useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import type { GlobeMarker } from "@/lib/builder-globe-markers"

interface BuildersGlobeProps {
  markers: GlobeMarker[]
}

function locationToAngles(lat: number, lng: number): [number, number] {
  return [
    Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
    (lat * Math.PI) / 180,
  ]
}

function isFrontFace(
  lat: number,
  lng: number,
  phi: number,
  theta: number,
): boolean {
  const latRad = (lat * Math.PI) / 180
  const lngRad = (lng * Math.PI) / 180 - Math.PI
  const cosLat = Math.cos(latRad)
  const x = -cosLat * Math.cos(lngRad)
  const y = Math.sin(latRad)
  const z = cosLat * Math.sin(lngRad)
  return (
    -Math.sin(phi) * Math.cos(theta) * x +
      Math.sin(theta) * y +
      Math.cos(phi) * Math.cos(theta) * z >=
    0
  )
}

const THEME = {
  dark: {
    dark: 1 as const,
    diffuse: 2.5,
    mapBrightness: 4,
    mapBaseBrightness: 0.02,
    baseColor: [0.12, 0.12, 0.14] as [number, number, number],
    markerColor: [0.055, 0.647, 0.914] as [number, number, number],
    glowColor: [0.05, 0.05, 0.08] as [number, number, number],
    opacity: 0.85,
  },
  light: {
    dark: 0 as const,
    diffuse: 3,
    mapBrightness: 6,
    mapBaseBrightness: 0.1,
    baseColor: [0.92, 0.92, 0.94] as [number, number, number],
    markerColor: [0.055, 0.647, 0.914] as [number, number, number],
    glowColor: [0.95, 0.95, 0.98] as [number, number, number],
    opacity: 0.9,
  },
}

interface LabelState {
  el: HTMLElement
  currentX: number
  currentY: number
  targetX: number
  targetY: number
  currentOpacity: number
  targetOpacity: number
}

export function BuildersGlobe({ markers }: BuildersGlobeProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phiRef = useRef(0)
  const thetaRef = useRef(0.15)
  const pointerInteracting = useRef<number | null>(null)
  const pointerInteractionMovement = useRef(0)
  const hoveredLabel = useRef(false)
  const focusRef = useRef<[number, number] | null>(null)
  const gsRef = useRef(0)
  const hoveredMarkerRef = useRef<string | null>(null)
  const [selected, setSelected] = useState<GlobeMarker | null>(null)

  const markersRef = useRef(markers)
  markersRef.current = markers
  const selectedRef = useRef(selected)
  selectedRef.current = selected

  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const config = THEME[mounted && resolvedTheme === "dark" ? "dark" : "light"]

  useEffect(() => {
    if (selected) {
      focusRef.current = locationToAngles(selected.lat, selected.lng)
    } else {
      focusRef.current = null
    }
  }, [selected])

  const handleClick = useCallback((marker: GlobeMarker) => {
    const current = selectedRef.current
    if (current?.id === marker.id) setSelected(null)
    else setSelected(marker)
  }, [])

  useEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return

    const measure = () => {
      gsRef.current = wrapper.offsetWidth
    }
    measure()
    window.addEventListener("resize", measure)

    const gs = gsRef.current
    const dpr = Math.min(window.devicePixelRatio, 2)

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: gs * dpr,
      height: gs * dpr,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: config.dark,
      diffuse: config.diffuse,
      mapSamples: 16000,
      mapBrightness: config.mapBrightness,
      mapBaseBrightness: config.mapBaseBrightness,
      baseColor: config.baseColor,
      markerColor: config.markerColor,
      glowColor: config.glowColor,
      markers: [],
      scale: 1,
      offset: [0, 0],
      opacity: config.opacity,
      markerElevation: 0.05,
    })

    const labelStates = new Map<string, LabelState>()
    const LERP = 0.18

    const createLabel = (marker: GlobeMarker): LabelState => {
      const key = marker.id
      const existing = labelStates.get(key)
      if (existing) return existing

      const el = document.createElement("div")
      el.style.cssText =
        "position:absolute;z-index:20;pointer-events:auto;transform:translate(-50%,-100%);opacity:0;display:none;cursor:pointer;margin-top:-12px;will-change:transform,opacity"

      const inner = document.createElement("div")
      inner.style.cssText =
        "display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:10px;white-space:nowrap;border:1px solid;backdrop-filter:blur(12px)"

      const flag = document.createElement("span")
      flag.className = `fi fi-${marker.countryCode} fis`
      flag.style.cssText =
        "width:24px;height:18px;border-radius:2px;flex-shrink:0"

      const info = document.createElement("div")
      info.style.cssText = "display:flex;flex-direction:column;gap:1px"

      const nameEl = document.createElement("span")
      nameEl.textContent = marker.name
      nameEl.style.cssText = "font-size:13px;font-weight:600;line-height:1.2"

      const locationEl = document.createElement("span")
      locationEl.textContent = `${marker.city}, ${marker.country}`
      locationEl.style.cssText = "font-size:11px;opacity:0.6;line-height:1.2"

      info.append(nameEl, locationEl)
      inner.append(flag, info)
      el.appendChild(inner)
      el.addEventListener("click", (e) => {
        e.stopPropagation()
        handleClick(marker)
      })
      el.addEventListener("mouseenter", () => {
        hoveredLabel.current = true
      })
      el.addEventListener("mouseleave", () => {
        hoveredLabel.current = false
      })
      wrapper.appendChild(el)

      const state: LabelState = {
        el,
        currentX: 0,
        currentY: 0,
        targetX: 0,
        targetY: 0,
        currentOpacity: 0,
        targetOpacity: 0,
      }
      labelStates.set(key, state)
      return state
    }

    const styleLabel = (state: LabelState, isSelected: boolean) => {
      const inner = state.el.firstElementChild as HTMLElement
      if (!inner) return
      if (isSelected) {
        inner.style.backgroundColor = "rgba(14,165,233,0.95)"
        inner.style.borderColor = "rgb(56,189,248)"
        inner.style.color = "rgb(255,255,255)"
        inner.style.boxShadow = "0 4px 20px rgba(14,165,233,0.3)"
      } else {
        inner.style.backgroundColor = "rgba(255,255,255,0.92)"
        inner.style.borderColor = "rgba(0,0,0,0.08)"
        inner.style.color = "rgb(20,20,25)"
        inner.style.boxShadow = "0 4px 20px rgba(0,0,0,0.15)"
      }
    }

    const hitZones = new Map<string, { el: HTMLElement; marker: GlobeMarker }>()

    const createHitZone = (marker: GlobeMarker): HTMLElement => {
      const key = marker.id
      const existing = hitZones.get(key)
      if (existing) return existing.el

      const el = document.createElement("div")
      el.style.cssText =
        "position:absolute;width:20px;height:20px;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;z-index:15;border-radius:50%"
      el.addEventListener("mouseenter", () => {
        hoveredMarkerRef.current = marker.id
        hoveredLabel.current = true
      })
      el.addEventListener("mouseleave", () => {
        hoveredMarkerRef.current = null
        hoveredLabel.current = false
      })
      el.addEventListener("click", (e) => {
        e.stopPropagation()
        handleClick(marker)
      })
      wrapper.appendChild(el)
      hitZones.set(key, { el, marker })
      return el
    }

    const doublePi = Math.PI * 2
    let rafId: number
    let frameCount = 0

    const animate = () => {
      const focus = focusRef.current
      const currentMarkers = markersRef.current
      const currentSelected = selectedRef.current
      const size = gsRef.current

      if (focus) {
        const [fp, ft] = focus
        const dp = (fp - phiRef.current + doublePi) % doublePi
        const dn = (phiRef.current - fp + doublePi) % doublePi
        if (dp < dn) phiRef.current += dp * 0.08
        else phiRef.current -= dn * 0.08
        thetaRef.current = thetaRef.current * 0.92 + ft * 0.08
      } else if (!pointerInteracting.current && !hoveredLabel.current) {
        phiRef.current += 0.002
        thetaRef.current = thetaRef.current * 0.95 + 0.15 * 0.05
      }

      const curPhi = phiRef.current + pointerInteractionMovement.current / 200

      globe.update({
        phi: curPhi,
        theta: thetaRef.current,
        width: size * dpr,
        height: size * dpr,
        markers: currentMarkers.map((marker, i) => ({
          location: [marker.lat, marker.lng] as [number, number],
          size: currentSelected?.id === marker.id ? 0.08 : 0.04,
          id: `marker-${i}`,
          color:
            currentSelected?.id === marker.id
              ? ([0.38, 0.82, 1] as [number, number, number])
              : undefined,
        })),
      })

      frameCount++
      if (frameCount % 6 === 0 && size > 0) {
        const anchors =
          wrapper.querySelectorAll<HTMLElement>('div[style*="anchor-name"]')
        const anchorMap = new Map<number, { lp: number; tp: number }>()
        anchors.forEach((anchor) => {
          const anchorName =
            anchor.style.getPropertyValue("anchor-name") ||
            (anchor.style as unknown as Record<string, string>)["anchorName"] ||
            ""
          const match = anchorName.match(/--cobe-marker-(\d+)/)
          if (!match) return
          const left = parseFloat(anchor.style.left)
          const top = parseFloat(anchor.style.top)
          if (!Number.isNaN(left) && !Number.isNaN(top)) {
            anchorMap.set(parseInt(match[1]), { lp: left, tp: top })
          }
        })

        const hovered = hoveredMarkerRef.current
        const activeHitKeys = new Set<string>()
        const showLabelKeys = new Set<string>()

        for (let i = 0; i < currentMarkers.length; i++) {
          const anchorPos = anchorMap.get(i)
          if (!anchorPos) continue
          const marker = currentMarkers[i]
          const front = isFrontFace(marker.lat, marker.lng, curPhi, thetaRef.current)
          const x = (anchorPos.lp / 100) * size
          const y = (anchorPos.tp / 100) * size

          if (front) {
            activeHitKeys.add(marker.id)
            const hitZone = createHitZone(marker)
            hitZone.style.left = `${x}px`
            hitZone.style.top = `${y}px`
            hitZone.style.display = ""

            if (
              currentSelected?.id === marker.id ||
              hovered === marker.id
            ) {
              showLabelKeys.add(marker.id)
              const state = createLabel(marker)
              const isSelected = currentSelected?.id === marker.id
              state.targetX = x
              state.targetY = y - 14
              state.targetOpacity = 1
              state.el.style.display = ""
              state.el.style.pointerEvents = "auto"
              styleLabel(state, isSelected)
            }
          }
        }

        for (const [key, { el }] of hitZones) {
          if (!activeHitKeys.has(key)) {
            el.style.display = "none"
          }
        }

        for (const [key, state] of labelStates) {
          if (!showLabelKeys.has(key)) {
            state.targetOpacity = 0
          }
        }
      }

      for (const [, state] of labelStates) {
        state.currentX += (state.targetX - state.currentX) * LERP
        state.currentY += (state.targetY - state.currentY) * LERP
        state.currentOpacity +=
          (state.targetOpacity - state.currentOpacity) * LERP
        if (state.currentOpacity < 0.01) {
          state.el.style.display = "none"
          state.el.style.pointerEvents = "none"
          continue
        }
        state.el.style.left = `${state.currentX}px`
        state.el.style.top = `${state.currentY}px`
        state.el.style.opacity = `${state.currentOpacity}`
      }

      rafId = requestAnimationFrame(animate)
    }
    rafId = requestAnimationFrame(animate)
    setTimeout(() => {
      if (canvas) canvas.style.opacity = "1"
    })

    return () => {
      cancelAnimationFrame(rafId)
      globe.destroy()
      window.removeEventListener("resize", measure)
      for (const state of labelStates.values()) state.el.remove()
      labelStates.clear()
      for (const { el } of hitZones.values()) el.remove()
      hitZones.clear()
    }
  }, [config, handleClick])

  return (
    <div className="relative flex h-[min(91vw,676px)] w-full items-center justify-center overflow-hidden">
      <div
        ref={wrapperRef}
        className="relative aspect-square"
        style={{ width: "min(100%, 676px)" }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            pointerInteracting.current =
              e.clientX - pointerInteractionMovement.current
            if (canvasRef.current) canvasRef.current.style.cursor = "grabbing"
          }}
          onPointerUp={() => {
            pointerInteracting.current = null
            phiRef.current += pointerInteractionMovement.current / 200
            pointerInteractionMovement.current = 0
            if (canvasRef.current) canvasRef.current.style.cursor = "grab"
          }}
          onPointerOut={() => {
            pointerInteracting.current = null
            phiRef.current += pointerInteractionMovement.current / 200
            pointerInteractionMovement.current = 0
            if (canvasRef.current) canvasRef.current.style.cursor = "grab"
          }}
          onMouseMove={(e) => {
            if (pointerInteracting.current !== null) {
              pointerInteractionMovement.current =
                e.clientX - pointerInteracting.current
            }
          }}
          onTouchMove={(e) => {
            if (pointerInteracting.current !== null && e.touches[0]) {
              pointerInteractionMovement.current =
                e.touches[0].clientX - pointerInteracting.current
            }
          }}
          style={{
            width: "100%",
            height: "100%",
            cursor: "grab",
            contain: "layout paint size",
            opacity: 0,
            transition: "opacity 1s ease",
          }}
        />
      </div>
    </div>
  )
}
