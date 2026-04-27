# Contributing

Thanks for your interest in improving `news.qiyang.dev`.

## Development

1. Fork and clone the repository.
2. Install dependencies with `bun install`.
3. Copy `.env.example` to `.env.local` and fill in local values.
4. Apply the database schema with `bun run db:push`.
5. Start the app with `bun run dev`.

## Quality Checks

Before opening a pull request, run:

```bash
bun run lint
bun run build
```

If you change the database schema, include the generated Drizzle migration.

## Pull Requests

- Keep changes focused.
- Explain the user-facing behavior change.
- Include screenshots for visible UI updates.
- Do not commit secrets, `.env.local`, generated build output, or unrelated formatting churn.
