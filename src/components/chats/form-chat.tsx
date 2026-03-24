import { messageZodSchema, type MessageZodSchema } from "@/lib/zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition, useRef, useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem } from "../ui/form"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Image as ImageIcon, Paperclip, X } from "lucide-react"

interface Props {
  sendMessage: (text?: string, file?: File) => Promise<void>
}

const FormChat = ({ sendMessage }: Props) => {
  const [isLoading, startTransition] = useTransition()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<MessageZodSchema>({
    resolver: zodResolver(messageZodSchema),
    defaultValues: {
      text: "",
    }
  })

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null)
      return
    }

    if (selectedFile.type.startsWith("image/")) {
      const url = URL.createObjectURL(selectedFile)
      setPreviewUrl(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setPreviewUrl(null)
    }
  }, [selectedFile])

  const onSubmit = async (values: MessageZodSchema) => {
    if (!values.text?.trim() && !selectedFile) return

    startTransition(() => {
      (async () => {
        try {
          await sendMessage(values.text, selectedFile || undefined)
          form.reset()
          setSelectedFile(null)
        } catch (error) {
          console.log(error)
        }
      })()
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* File Preview */}
      {selectedFile && (
        <div className="flex items-center gap-2 p-2 bg-muted rounded-lg w-fit animate-in fade-in slide-in-from-bottom-2">
          {previewUrl ? (
            <div className="relative w-12 h-12 rounded overflow-hidden border">
              <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="flex items-center gap-2 px-2">
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs truncate max-w-[150px] font-medium">{selectedFile.name}</span>
            </div>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-full"
            onClick={() => setSelectedFile(null)}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex gap-2 items-end"
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
          />
          
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 shrink-0 text-muted-foreground hover:text-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            <ImageIcon className="h-5 w-5" />
          </Button>

          <FormField
            control={form.control}
            name="text"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input
                    placeholder="Escribe un mensaje..."
                    className="h-10 px-4 focus-visible:ring-1 focus-visible:ring-offset-0"
                    autoComplete="off"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          
          <Button
            type="submit"
            size="sm"
            disabled={isLoading || (!form.watch("text")?.trim() && !selectedFile)}
            className="h-10 px-4 shadow-sm"
          >
            {isLoading ? (
              <span className="animate-pulse flex gap-1">
                <span className="h-1 w-1 bg-current rounded-full" />
                <span className="h-1 w-1 bg-current rounded-full" />
                <span className="h-1 w-1 bg-current rounded-full" />
              </span>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
              >
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            )}
          </Button>
        </form>
      </Form>
    </div>
  )
}

export default FormChat
