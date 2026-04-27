"use client"

import { PlusIcon } from "lucide-react"

import { SubmitNewsForm } from "@/components/news/submit-news-form"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function SubmitNewsSheet() {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button>
            <PlusIcon />
            Submit news
          </Button>
        }
      />
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Submit news</SheetTitle>
          <SheetDescription>
            Add a title and link. New submissions are published immediately.
          </SheetDescription>
        </SheetHeader>
        <SubmitNewsForm />
      </SheetContent>
    </Sheet>
  )
}
