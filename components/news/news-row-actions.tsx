"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import {
  ArrowBigUpIcon,
  EyeIcon,
  EyeOffIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import {
  deleteNews,
  setNewsHidden,
  updateNews,
  upvoteNews,
} from "@/lib/news/actions"
import { AuthDialog } from "@/components/auth/auth-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import type { NewsItem } from "@/lib/db/schema"

export function NewsRowActions({ news }: { news: NewsItem }) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const isOwner = Boolean(session?.user.id && session.user.id === news.userId)

  function handleResult(result: {
    code?: string
    message: string
    ok: boolean
  }) {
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
  }

  function handleUpVote() {
    if (!session) {
      setAuthOpen(true)
      return
    }

    startTransition(async () => {
      handleResult(await upvoteNews(news.id))
    })
  }

  function handleToggleHidden() {
    startTransition(async () => {
      handleResult(await setNewsHidden(news.id, !news.isHidden))
    })
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteNews(news.id)
      handleResult(result)

      if (result.ok) {
        setDeleteOpen(false)
      }
    })
  }

  function handleEdit(formData: FormData) {
    startTransition(async () => {
      const result = await updateNews(news.id, formData)
      handleResult(result)

      if (result.ok) {
        setEditOpen(false)
      }
    })
  }

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={isPending}
              aria-label="Open news actions"
              title="Actions"
            >
              <MoreHorizontalIcon />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={handleUpVote}>
            <ArrowBigUpIcon />
            Up vote
          </DropdownMenuItem>
          {isOwner ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <PencilIcon />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleToggleHidden}>
                {news.isHidden ? <EyeIcon /> : <EyeOffIcon />}
                {news.isHidden ? "Show" : "Hide"}
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Edit news</SheetTitle>
            <SheetDescription>
              Update the title or link for your submission.
            </SheetDescription>
          </SheetHeader>
          <form action={handleEdit} className="grid gap-4 px-4 pb-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`edit-news-title-${news.id}`}>Title</Label>
              <Input
                id={`edit-news-title-${news.id}`}
                name="title"
                type="text"
                minLength={3}
                required
                defaultValue={news.title}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`edit-news-url-${news.id}`}>Link</Label>
              <Input
                id={`edit-news-url-${news.id}`}
                name="url"
                type="url"
                required
                defaultValue={news.url}
              />
            </div>
            <Button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto"
            >
              {isPending ? "Saving..." : "Save"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete news</DialogTitle>
            <DialogDescription>
              This permanently removes your submission and its votes.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleDelete}
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  )
}
