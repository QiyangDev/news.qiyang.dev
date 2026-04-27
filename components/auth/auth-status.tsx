"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { LogInIcon, LogOutIcon } from "lucide-react"
import { toast } from "sonner"

import { AuthDialog } from "@/components/auth/auth-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { authClient } from "@/lib/auth-client"

export function AuthStatus() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [isSigningOut, startSigningOut] = useTransition()

  if (isPending) {
    return (
      <div className="flex h-8 items-center justify-end">
        <span className="text-sm text-muted-foreground">Checking...</span>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex h-8 items-center justify-end">
        <Button
          variant="outline"
          size="icon"
          title="Sign in"
          onClick={() => setAuthOpen(true)}
        >
          <LogInIcon />
          <span className="sr-only">Sign in</span>
        </Button>
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      </div>
    )
  }

  return (
    <div className="flex h-8 items-center justify-end gap-2">
      <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:inline">
        {session.user.email}
      </span>
      <Button
        variant="outline"
        size="icon"
        disabled={isSigningOut}
        title="Sign out"
        onClick={() => {
          startSigningOut(async () => {
            await authClient.signOut()
            toast.success("Signed out.")
            router.refresh()
          })
        }}
      >
        {isSigningOut ? <Spinner /> : <LogOutIcon />}
        <span className="sr-only">Sign out</span>
      </Button>
    </div>
  )
}
