# news.qiyang.dev

A small public news board built with Next.js, shadcn/ui, Drizzle ORM, Better Auth, and PostgreSQL.

Visitors can read news links without signing in. Signed-in users can submit news and up vote each news item once.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FQiyangDev%2Fnews.qiyang.dev.git&project-name=news-qiyang-dev&repository-name=news.qiyang.dev&env=DATABASE_URL,BETTER_AUTH_SECRET,BETTER_AUTH_URL&envDescription=Required%20environment%20variables%20for%20PostgreSQL%20and%20Better%20Auth)

## Features

- News table with TanStack Table pagination and column visibility controls
- Email/password authentication with Better Auth
- One vote per user per news item
- Drizzle ORM schema and migrations
- shadcn/ui components, Sonner toasts, and dark mode support

## Tech Stack

- Next.js App Router
- React 19
- Tailwind CSS 4
- shadcn/ui
- Drizzle ORM
- Better Auth
- PostgreSQL
- Bun

## Getting Started

Install dependencies:

```bash
bun install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Fill in the required values:

```env
DATABASE_URL="postgresql://news:news@localhost:5432/news"
BETTER_AUTH_SECRET="generate-a-long-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
```

Start the local PostgreSQL database:

```bash
bun run db:up
```

Push the database schema:

```bash
bun run db:push
```

Start the development server:

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database

The Drizzle schema lives in [lib/db/schema.ts](./lib/db/schema.ts). Migrations are stored in [drizzle](./drizzle).

Useful commands:

```bash
bun run db:up
bun run db:down
bun run db:generate
bun run db:push
```

Local development uses the PostgreSQL service defined in [compose.yml](./compose.yml). The default local connection string is:

```env
DATABASE_URL="postgresql://news:news@localhost:5432/news"
```

## Scripts

```bash
bun run dev
bun run lint
bun run build
bun run start
```

## Environment Variables

See [.env.example](./.env.example) for the full contract. Do not commit `.env.local` or production secrets.

## Deployment

This project is deployed with Vercel.

Configure the production environment variables in the Vercel project settings:

```env
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="generate-a-long-random-secret"
BETTER_AUTH_URL="https://your-domain.example"
```

Before deploying schema changes, generate and review the Drizzle migration, then apply it to the production database using the deployment workflow you trust for that database.

## License

MIT
