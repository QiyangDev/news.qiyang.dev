"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { ArrowBigUpIcon } from "lucide-react"
import { toast } from "sonner"

import { upvoteNews } from "@/app/actions"
import { AuthDialog } from "@/components/auth/auth-dialog"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function NewsRowActions({ newsId }: { newsId: string }) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="flex justify-end">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={isPending}
        aria-label="Up vote news"
        title="Up vote"
        onClick={() => {
          if (!session) {
            setAuthOpen(true)
            return
          }

          startTransition(async () => {
            const result = await upvoteNews(newsId)

            if (result.ok) {
              toast.success(result.message)
              router.refresh()
              return
            }

            if (result.code === "UNAUTHORIZED") {
              setAuthOpen(true)
              return
            }

            if (result.code === "ALREADY_VOTED") {
              toast.info(result.message)
              return
            }

            toast.error(result.message)
          })
        }}
      >
        <ArrowBigUpIcon />
      </Button>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  )
}
