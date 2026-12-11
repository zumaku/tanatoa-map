import type { MapViewport } from "@/components/ui/map"

const NICE = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000]
const BAR_MAX_PX = 120

function scaleBar({ center, zoom }: MapViewport) {
  // meter per piksel pada zoom (tile 512px, MapLibre) di garis lintang pusat
  const mpp = (40075016.686 * Math.cos((center[1] * Math.PI) / 180)) / (512 * 2 ** zoom)
  const meters = [...NICE].reverse().find((n) => n / mpp <= BAR_MAX_PX) ?? NICE[0]
  return {
    px: meters / mpp,
    label: meters >= 1000 ? `${meters / 1000} km` : `${meters} m`,
  }
}

export function MapInfo({ viewport }: { viewport: MapViewport }) {
  const [lng, lat] = viewport.center
  const bar = scaleBar(viewport)
  return (
    <div className="bg-background/90 absolute bottom-6 left-3 z-10 space-y-1.5 rounded-md border px-2.5 py-1.5 font-mono text-xs shadow-sm backdrop-blur">
      <div>
        {lat.toFixed(5)}, {lng.toFixed(5)}
        <span className="text-muted-foreground"> · zoom {viewport.zoom.toFixed(1)}</span>
      </div>
      <div className="flex items-center gap-2">
        <div
          className="h-1.5 border-x-2 border-b-2 border-foreground"
          style={{ width: bar.px }}
        />
        <span>{bar.label}</span>
      </div>
    </div>
  )
}
