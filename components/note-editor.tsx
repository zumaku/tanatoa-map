"use client"

import { Fragment, useEffect, useRef } from "react"
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  Bold, Italic, Underline, Strikethrough, Link as LinkIcon, List,
  ListOrdered, Quote, Code, Minus, Undo2, Redo2,
} from "lucide-react"
import { Toggle } from "@/components/ui/toggle"
import { Separator } from "@/components/ui/separator"

type Props = {
  value: JSONContent | null
  onChange?: (json: JSONContent) => void
  /** Mode pratinjau: tanpa toolbar dan tidak bisa diedit */
  readOnly?: boolean
}

export function NoteEditor({ value, onChange, readOnly = false }: Props) {
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  // Catatan: StarterKit v3 sudah menyertakan Underline dan Link.
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        link: { openOnClick: false, autolink: true },
      }),
    ],
    editable: !readOnly,
    content: value ?? "",
    editorProps: {
      attributes: {
        class:
          (readOnly ? "p-0 outline-none" : "min-h-[240px] p-3 outline-none") +
          " [&_h1]:text-3xl [&_h2]:text-2xl [&_h3]:text-xl [&_h4]:text-lg [&_h1,&_h2,&_h3,&_h4]:font-semibold [&_h1,&_h2,&_h3,&_h4]:my-2 [&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:pl-6 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_code]:bg-muted [&_code]:px-1 [&_pre]:bg-muted [&_pre]:p-2 [&_pre]:rounded",
      },
    },
    onUpdate: ({ editor }) => onChangeRef.current?.(editor.getJSON()),
  })

  if (!editor) return null

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined
    const url = window.prompt("URL", prev ?? "https://")
    if (url === null) return
    if (url === "") editor.chain().focus().unsetLink().run()
    else editor.chain().focus().setLink({ href: url }).run()
  }

  const T = (
    pressed: boolean, onClick: () => void, label: string, children: React.ReactNode
  ) => (
    <Toggle size="sm" pressed={pressed} onPressedChange={onClick} aria-label={label}>
      {children}
    </Toggle>
  )
  const c = () => editor.chain().focus()

  if (readOnly) return <EditorContent editor={editor} />

  return (
    <div className="rounded-md border">
      <div className="flex flex-wrap items-center gap-0.5 border-b p-1">
        {([1, 2, 3, 4] as const).map((level) => (
          <Fragment key={level}>
            {T(editor.isActive("heading", { level }),
              () => c().toggleHeading({ level }).run(), `Heading ${level}`,
              <span className="text-xs font-bold">H{level}</span>)}
          </Fragment>
        ))}
        <Separator orientation="vertical" className="mx-1 h-6" />
        {T(editor.isActive("bold"), () => c().toggleBold().run(), "Tebal", <Bold />)}
        {T(editor.isActive("italic"), () => c().toggleItalic().run(), "Miring", <Italic />)}
        {T(editor.isActive("underline"), () => c().toggleUnderline().run(), "Garis bawah", <Underline />)}
        {T(editor.isActive("strike"), () => c().toggleStrike().run(), "Coret", <Strikethrough />)}
        {T(editor.isActive("link"), setLink, "Tautan", <LinkIcon />)}
        <Separator orientation="vertical" className="mx-1 h-6" />
        {T(editor.isActive("bulletList"), () => c().toggleBulletList().run(), "Daftar", <List />)}
        {T(editor.isActive("orderedList"), () => c().toggleOrderedList().run(), "Daftar bernomor", <ListOrdered />)}
        {T(editor.isActive("blockquote"), () => c().toggleBlockquote().run(), "Kutipan", <Quote />)}
        {T(editor.isActive("codeBlock"), () => c().toggleCodeBlock().run(), "Kode", <Code />)}
        {T(false, () => c().setHorizontalRule().run(), "Garis pemisah", <Minus />)}
        <Separator orientation="vertical" className="mx-1 h-6" />
        {T(false, () => c().undo().run(), "Urungkan", <Undo2 />)}
        {T(false, () => c().redo().run(), "Ulangi", <Redo2 />)}
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
