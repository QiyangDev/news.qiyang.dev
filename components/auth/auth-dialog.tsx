"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type AuthMode = "sign-in" | "sign-up"

export function AuthDialog({
  open,
  onOpenChange,
  onAuthenticated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAuthenticated?: () => void
}) {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>("sign-in")
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()
  const isSignUp = mode === "sign-up"

  function handleSubmit(formData: FormData) {
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const name = String(formData.get("name") ?? "").trim()

    setMessage("")

    startTransition(async () => {
      const result = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        setMessage(result.error.message ?? "Authentication failed.")
        return
      }

      toast.success(isSignUp ? "Account created." : "Signed in.")
      onOpenChange(false)
      onAuthenticated?.()
      router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isSignUp ? "Create account" : "Sign in"}</DialogTitle>
          <DialogDescription>
            Sign in to submit news and vote on links.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="grid gap-4">
          {isSignUp ? (
            <div className="grid gap-1.5">
              <Label htmlFor="auth-name">Name</Label>
              <Input
                id="auth-name"
                name="name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
              />
            </div>
          ) : null}
          <div className="grid gap-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={isSignUp ? "new-password" : "current-password"}
            />
          </div>
          {message ? (
            <p className="text-sm text-destructive" role="status">
              {message}
            </p>
          ) : null}
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "Please wait..."
              : isSignUp
                ? "Create account"
                : "Sign in"}
          </Button>
        </form>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setMessage("")
            setMode(isSignUp ? "sign-in" : "sign-up")
          }}
        >
          {isSignUp
            ? "Already have an account? Sign in"
            : "Need an account? Create one"}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
