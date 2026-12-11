export const HOUSE_COLORS = [
  { name: "Merah", value: "#ef4444" },
  { name: "Oranye", value: "#f97316" },
  { name: "Kuning", value: "#eab308" },
  { name: "Hijau", value: "#22c55e" },
  { name: "Biru", value: "#3b82f6" },
  { name: "Ungu", value: "#a855f7" },
  { name: "Merah muda", value: "#ec4899" },
  { name: "Abu-abu", value: "#6b7280" },
] as const

export const DEFAULT_HOUSE_COLOR = HOUSE_COLORS[0].value

export type House = {
  id: string
  title: string
  lat: number
  lng: number
  /** JSON Tiptap, disimpan sebagai string agar aman untuk Firestore */
  content: string
  /** Kode warna hex pin; kosong = warna default */
  color?: string
  ownerUid: string
}
