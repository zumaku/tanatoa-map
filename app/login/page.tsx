"use client"

import Image from "next/image"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { signInWithEmailAndPassword } from "firebase/auth"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { auth } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(email: string, password: string) {
  const errors: { email?: string; password?: string } = {}
  if (!email.trim()) errors.email = "Email wajib diisi."
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Format email tidak valid."
  if (!password) errors.password = "Kata sandi wajib diisi."
  else if (password.length < 6) errors.password = "Kata sandi minimal 6 karakter."
  return errors
}

function authMessage(code: string) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email atau kata sandi salah."
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan. Coba lagi nanti."
    case "auth/network-request-failed":
      return "Tidak ada koneksi internet."
    default:
      return "Gagal masuk. Silakan coba lagi."
  }
}

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [touched, setTouched] = useState({ email: false, password: false })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const errors = validate(email, password)
  const showEmailError = (touched.email || submitted) && errors.email
  const showPasswordError = (touched.password || submitted) && errors.password

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    setError("")
    if (errors.email || errors.password) return
    setBusy(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      router.replace("/")
    } catch (err) {
      setError(authMessage((err as { code?: string }).code ?? ""))
      setBusy(false)
    }
  }

  return (
    <main className="bg-muted/40 flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        noValidate
        className="bg-background w-full max-w-sm space-y-5 rounded-xl border p-6 shadow-sm"
      >
        <div>
          <Image
            src="/tanatoa-map-logo.png"
            alt="Tanatoa Map"
            width={405}
            height={178}
            priority
            className="h-16 w-auto dark:invert"
          />
          <h1 className="sr-only">Tanatoa Map</h1>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@contoh.com"
            value={email}
            aria-invalid={!!showEmailError}
            aria-describedby={showEmailError ? "email-error" : undefined}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          />
          {showEmailError && (
            <p id="email-error" className="text-destructive text-sm">{errors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">Kata sandi</label>
          <div className="relative">
            <Input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Minimal 6 karakter"
              className="pr-10"
              value={password}
              aria-invalid={!!showPasswordError}
              aria-describedby={showPasswordError ? "password-error" : undefined}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute top-1/2 right-1 -translate-y-1/2"
              aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              onClick={() => setShow((s) => !s)}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {showPasswordError && (
            <p id="password-error" className="text-destructive text-sm">{errors.password}</p>
          )}
        </div>

        {error && (
          <p role="alert" className="bg-destructive/10 text-destructive rounded-md p-2.5 text-sm">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          {busy ? "Memproses…" : "Masuk"}
        </Button>
      </form>
    </main>
  )
}
