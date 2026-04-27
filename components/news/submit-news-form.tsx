"use client"

import { useActionState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"

import { submitNews, type SubmitNewsState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialSubmitNewsState: SubmitNewsState = {
  message: "",
  ok: false,
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? "Submitting..." : "Submit"}
    </Button>
  )
}

export function SubmitNewsForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const [state, formAction] = useActionState(
    submitNews,
    initialSubmitNewsState
  )

  useEffect(() => {
    if (!state.ok) {
      return
    }

    toast.success(state.message)
    onSubmitted?.()
  }, [onSubmitted, state])

  return (
    <form
      action={formAction}
      className="grid gap-4 px-4 pb-4"
    >
      <div className="grid gap-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          type="text"
          minLength={3}
          required
          placeholder="Launch notes"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="url">Link</Label>
        <Input
          id="url"
          name="url"
          type="url"
          required
          placeholder="https://example.com/news"
        />
      </div>
      <SubmitButton />
      {state.message && !state.ok ? (
        <p
          className="text-sm text-destructive"
          role="status"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
