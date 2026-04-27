"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { ArrowBigUpIcon } from "lucide-react"

import { upvoteNews } from "@/app/actions"
import { Button } from "@/components/ui/button"

export function NewsRowActions({ newsId }: { newsId: string }) {
  const router = useRouter()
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
          startTransition(async () => {
            await upvoteNews(newsId)
            router.refresh()
          })
        }}
      >
        <ArrowBigUpIcon />
      </Button>
    </div>
  )
}
