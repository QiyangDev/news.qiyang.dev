"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { SubmitNewsForm } from "@/components/news/submit-news-form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";

export function SubmitNewsSheet() {
  const { data: session } = authClient.useSession();
  const [authOpen, setAuthOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  if (!session) {
    return (
      <>
        <Button
          variant="outline"
          size="icon"
          title="Submit news"
          onClick={() => setAuthOpen(true)}
        >
          <PlusIcon />
          <span className="sr-only">Submit news</span>
        </Button>
        <AuthDialog
          open={authOpen}
          onOpenChange={setAuthOpen}
          onAuthenticated={() => setSheetOpen(true)}
        />
      </>
    );
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" title="Submit news">
            <PlusIcon />
            <span className="sr-only">Submit news</span>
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
        <SubmitNewsForm onSubmitted={() => setSheetOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
