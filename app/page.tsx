import { connection } from "next/server";

import { AuthStatus } from "@/components/auth/auth-status";
import { NewsDataTable } from "@/components/news/news-data-table";
import { ThemeToggle } from "@/components/theme-toggle";
import { getLatestNews } from "@/lib/news";

export default async function Home() {
  await connection();

  const { news, error } = await getLatestNews();

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">
              news.qiyang.dev
            </p>
            <div className="flex items-center gap-2">
              <AuthStatus />
              <ThemeToggle />
            </div>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">News</h1>
        </header>

        <section>
          {error ? (
            <div className="px-4 py-10 text-sm text-destructive sm:px-6">
              {error}
            </div>
          ) : (
            <NewsDataTable news={news} />
          )}
        </section>
      </div>
    </main>
  );
}
