"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy, Pencil, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import type { JSONContent } from "@tiptap/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { NoteEditor } from "@/components/note-editor"
import { DEFAULT_HOUSE_COLOR, HOUSE_COLORS, type House } from "@/lib/houses"

type Patch = Partial<Pick<House, "title" | "content" | "color">>

type Props = {
  house: House
  editing: boolean
  onEditingChange: (editing: boolean) => void
  onSave: (patch: Patch) => void
  onDelete: () => void
  onClose: () => void
}

const parse = (content: string): JSONContent | null =>
  content ? JSON.parse(content) : null

function CoordRow({ house }: { house: House }) {
  return (
    <div className="text-muted-foreground flex items-center gap-1.5 font-mono text-xs">
      <span>{house.lat.toFixed(6)}, {house.lng.toFixed(6)}</span>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label="Salin koordinat"
        onClick={() =>
          navigator.clipboard
            .writeText(`${house.lat}, ${house.lng}`)
            .then(() => toast.success("Koordinat disalin"))
            .catch(() => toast.error("Gagal menyalin"))
        }
      >
        <Copy />
      </Button>
    </div>
  )
}

function DeleteButton({ house, onDelete }: { house: House; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Hapus" onClick={() => setOpen(true)}>
        <Trash2 />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Hapus rumah ini?"
        description={`"${house.title || "Tanpa judul"}" beserta catatannya akan dihapus permanen.`}
        onConfirm={onDelete}
      />
    </>
  )
}

function Preview({ house, onEdit, onDelete, onClose }: {
  house: House
  onEdit: () => void
  onDelete: () => void
  onClose: () => void
}) {
  return (
    <>
      <div className="flex items-start gap-2">
        <span
          className="mt-1.5 size-4 shrink-0 rounded-full border-2 border-background ring-1 ring-border"
          style={{ backgroundColor: house.color ?? DEFAULT_HOUSE_COLOR }}
          aria-hidden
        />
        <h2 className="flex-1 text-xl leading-snug font-semibold break-words">
          {house.title || <span className="text-muted-foreground">Tanpa judul</span>}
        </h2>
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Pencil /> Edit
        </Button>
        <DeleteButton house={house} onDelete={onDelete} />
        <Button variant="ghost" size="icon" aria-label="Tutup" onClick={onClose}>
          <X />
        </Button>
      </div>
      <CoordRow house={house} />
      {house.content ? (
        // key: pasang ulang editor saat isi berubah (setelah edit)
        <NoteEditor key={house.content} readOnly value={parse(house.content)} />
      ) : (
        <p className="text-muted-foreground text-sm">Belum ada catatan.</p>
      )}
    </>
  )
}

function Form({ house, onSave, onDone, onDelete, onClose }: {
  house: House
  onSave: (patch: Patch) => void
  onDone: () => void
  onDelete: () => void
  onClose: () => void
}) {
  const [title, setTitle] = useState(house.title)
  const [color, setColor] = useState(house.color ?? DEFAULT_HOUSE_COLOR)
  const [initial] = useState(() => parse(house.content))
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pending = useRef<Patch>({})
  const saveRef = useRef(onSave)
  useEffect(() => {
    saveRef.current = onSave
  })

  const flush = () => {
    clearTimeout(timer.current)
    if (Object.keys(pending.current).length) {
      saveRef.current(pending.current)
      pending.current = {}
    }
  }
  const queue = (patch: Patch) => {
    pending.current = { ...pending.current, ...patch }
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, 800)
  }
  // Simpan sisa perubahan saat form ditutup.
  useEffect(() => flush, [])

  return (
    <>
      <div className="flex items-center gap-2">
        <Input
          value={title}
          placeholder="Judul / alamat rumah"
          autoFocus={!house.title}
          onChange={(e) => {
            setTitle(e.target.value)
            queue({ title: e.target.value })
          }}
        />
        <Button size="sm" onClick={onDone}>
          <Check /> Selesai
        </Button>
        <DeleteButton house={house} onDelete={onDelete} />
        <Button variant="ghost" size="icon" aria-label="Tutup" onClick={onClose}>
          <X />
        </Button>
      </div>
      <div className="flex items-center gap-2" role="radiogroup" aria-label="Warna pin">
        {HOUSE_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={color === c.value}
            aria-label={c.name}
            title={c.name}
            style={{ backgroundColor: c.value }}
            className="flex size-7 items-center justify-center rounded-full border-2 border-background ring-1 ring-border transition-transform hover:scale-110 aria-checked:ring-2 aria-checked:ring-foreground"
            onClick={() => {
              setColor(c.value)
              queue({ color: c.value })
            }}
          >
            {color === c.value && <Check className="size-4 text-white" />}
          </button>
        ))}
      </div>
      <CoordRow house={house} />
      <NoteEditor value={initial} onChange={(json) => queue({ content: JSON.stringify(json) })} />
    </>
  )
}

type Snap = "half" | "full"

export function HousePanel({ house, editing, onEditingChange, onSave, onDelete, onClose }: Props) {
  const [snap, setSnap] = useState<Snap>("half")
  const gesture = useRef<{ y: number; atTop: boolean; done: boolean } | null>(null)

  // Bottom sheet (mobile): geser ke atas = layar penuh, geser ke bawah = kecil / tutup.
  // Saat mode edit, gestur hanya dari pegangan agar tidak mengganggu pengetikan.
  const onTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const fromHandle = !!(e.target as HTMLElement).closest("[data-sheet-handle]")
    if (editing && !fromHandle) {
      gesture.current = null
      return
    }
    gesture.current = {
      y: e.touches[0].clientY,
      atTop: e.currentTarget.scrollTop <= 0 || fromHandle,
      done: false,
    }
  }
  const onTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const g = gesture.current
    if (!g || g.done) return
    const dy = e.touches[0].clientY - g.y
    if (dy < -40 && snap === "half") {
      setSnap("full")
      g.done = true
    } else if (dy > 60 && g.atTop) {
      g.done = true
      if (snap === "full") setSnap("half")
      else onClose()
    }
  }

  return (
    <aside
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      className={`bg-background absolute inset-x-0 bottom-0 z-20 flex flex-col gap-3 overflow-y-auto overscroll-contain border-t-2 border-foreground/20 px-4 pb-4 shadow-[0_-8px_30px_rgba(0,0,0,0.25)] transition-[height,border-radius] duration-200 md:inset-y-0 md:right-0 md:left-auto md:h-full md:w-[480px] md:rounded-none md:border-t-0 md:border-l md:py-4 md:shadow-lg ${
        snap === "full" ? "h-dvh rounded-none" : "h-[55dvh] rounded-t-2xl"
      }`}
    >
      <div
        data-sheet-handle
        className="bg-background sticky top-0 z-10 -mx-4 flex shrink-0 cursor-grab touch-none justify-center py-2.5 md:hidden"
        onClick={() => setSnap((v) => (v === "half" ? "full" : "half"))}
      >
        <div className="bg-foreground/30 h-1.5 w-12 rounded-full" />
      </div>
      {editing ? (
        <Form
          house={house}
          onSave={onSave}
          onDone={() => onEditingChange(false)}
          onDelete={onDelete}
          onClose={onClose}
        />
      ) : (
        <Preview
          house={house}
          onEdit={() => onEditingChange(true)}
          onDelete={onDelete}
          onClose={onClose}
        />
      )}
    </aside>
  )
}
