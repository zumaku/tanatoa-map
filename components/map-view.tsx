"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc,
  updateDoc, where,
} from "firebase/firestore"
import { signOut } from "firebase/auth"
import { toast } from "sonner"
import { LogOut, MapPinPlus } from "lucide-react"
import { Map, MapControls, MapMarker, MarkerContent, MarkerLabel, useMap, type MapViewport } from "@/components/ui/map"
import { Button } from "@/components/ui/button"
import { TanatoaBanner } from "@/components/tanatoa-banner"
import { ThemeToggle } from "@/components/theme-toggle"
import { MapInfo } from "@/components/map-info"
import { HousePanel } from "@/components/house-panel"
import { useAuth } from "@/components/auth-provider"
import { auth, db } from "@/lib/firebase"
import { DEFAULT_HOUSE_COLOR, type House } from "@/lib/houses"

function ClickToAdd({ active, onPick }: {
  active: boolean
  onPick: (lng: number, lat: number) => void
}) {
  const { map, isLoaded } = useMap()
  useEffect(() => {
    if (!map || !isLoaded || !active) return
    const handler = (e: { lngLat: { lng: number; lat: number } }) =>
      onPick(e.lngLat.lng, e.lngLat.lat)
    map.on("click", handler)
    map.getCanvas().style.cursor = "crosshair"
    return () => {
      map.off("click", handler)
      map.getCanvas().style.cursor = ""
    }
  }, [map, isLoaded, active, onPick])
  return null
}

const INITIAL_VIEWPORT: MapViewport = {
  center: [120.51254, -5.86521], zoom: 17.8, bearing: 0, pitch: 0,
}

export function MapView() {
  const [viewport, setViewport] = useState(INITIAL_VIEWPORT)
  const { user, loading } = useAuth()
  const router = useRouter()
  const [houses, setHouses] = useState<House[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.replace("/login")
  }, [loading, user, router])

  useEffect(() => {
    if (!user) return
    return onSnapshot(
      query(collection(db, "houses"), where("ownerUid", "==", user.uid)),
      (snap) =>
        setHouses(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as House)),
      () => toast.error("Gagal memuat data")
    )
  }, [user])

  if (loading || !user) return null
  const selected = houses.find((h) => h.id === selectedId)

  function addHouse(lng: number, lat: number) {
    const ref = doc(collection(db, "houses"))
    // Tidak di-await: saat offline promise baru selesai setelah tersinkron.
    setDoc(ref, {
      title: "", lat, lng, content: "", ownerUid: user!.uid,
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    }).catch(() => toast.error("Gagal menyimpan pin"))
    setAdding(false)
    setSelectedId(ref.id)
    setEditing(true) // pin baru langsung membuka form
  }

  return (
    <div className="relative h-screen w-screen">
      <Map
        center={INITIAL_VIEWPORT.center}
        zoom={INITIAL_VIEWPORT.zoom}
        onViewportChange={setViewport}
        className="h-full w-full"
      >
        <MapControls />
        <ClickToAdd active={adding} onPick={addHouse} />
        {houses.map((h) => (
          <MapMarker
            key={h.id}
            longitude={h.lng}
            latitude={h.lat}
            onClick={() => {
              setSelectedId(h.id)
              setEditing(false)
            }}
          >
            <MarkerContent>
              <div
                style={{ backgroundColor: h.color ?? DEFAULT_HOUSE_COLOR }}
                className={`size-4 rounded-full border-2 border-white shadow transition-transform ${
                  h.id === selectedId ? "scale-150 ring-2 ring-foreground" : ""
                }`}
              />
              {h.title.trim() && (
                <MarkerLabel className="max-w-40 truncate text-xs font-semibold [text-shadow:0_0_3px_var(--background),0_0_3px_var(--background),0_0_3px_var(--background)]">
                  {h.title}
                </MarkerLabel>
              )}
            </MarkerContent>
          </MapMarker>
        ))}
      </Map>

      <header className="pointer-events-none absolute inset-x-3 top-3 z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="pointer-events-auto flex justify-start">
          <Button
            variant={adding ? "default" : "secondary"}
            size="icon"
            className="md:w-auto md:px-3"
            aria-label="Tambah rumah"
            onClick={() => setAdding((a) => !a)}
          >
            <MapPinPlus />
            <span className="hidden md:inline">Tambah rumah</span>
          </Button>
        </div>
        <TanatoaBanner className="w-28 drop-shadow-md sm:w-36 md:w-44" />
        <div className="pointer-events-auto flex justify-end gap-2">
          <ThemeToggle />
          <Button variant="secondary" size="icon" aria-label="Keluar" onClick={() => signOut(auth)}>
            <LogOut />
          </Button>
        </div>
      </header>

      {adding && (
        <div className="bg-primary text-primary-foreground pointer-events-none absolute top-16 left-1/2 z-10 -translate-x-1/2 rounded-full px-3 py-1.5 text-sm shadow-md md:top-20">
          Ketuk peta untuk menaruh pin
        </div>
      )}

      <MapInfo viewport={viewport} />

      {selected && (
        <HousePanel
          key={selected.id}
          house={selected}
          editing={editing}
          onEditingChange={setEditing}
          onSave={(patch) =>
            updateDoc(doc(db, "houses", selected.id), {
              ...patch, updatedAt: serverTimestamp(),
            }).catch(() => toast.error("Gagal menyimpan"))
          }
          onDelete={() => {
            deleteDoc(doc(db, "houses", selected.id))
            setSelectedId(null)
          }}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}
