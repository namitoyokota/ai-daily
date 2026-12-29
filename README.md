# ai-daily

Run `ai-daily` for three short AI developer updates, each with a source link.

## Install from this checkout

Use Node.js 22 or newer and npm.

```sh
npm ci
npm link
```

## Sign in to Cursor Agent

Install [Cursor CLI](https://cursor.com/cli) if needed. Make sure `cursor-agent` is on your PATH. Run these commands in Terminal and complete the browser sign-in.

```sh
cursor-agent login
cursor-agent status
```

## Run

```sh
ai-daily
```

The terminal shows progress while fetching and summarizing. Set `NO_COLOR=1` to disable colors. Piping or redirecting the digest produces three plain bullets without animation.

No OpenAI key is required. Each digest uses your Cursor account and is subject to its usage limits and billing settings.

## Coverage

The digest looks for tools and techniques you can try while building with AI, including parallel coding agents, context management, testing and evals.

- [AI Engineer](https://www.youtube.com/@aiDotEngineer) supplies recent conference talks.
- [Hacker News](https://hn.algolia.com/api) is searched by topic, including coding agents, swarms, Claude Code, Codex, MCP and LLMs.
- [DEV](https://dev.to) supplies posts tagged `aiagents`, `llm` or `aicoding`.

The 24-hour window uses upload, submission or publication time. A new post may cover an older technique. The CLI deduplicates links and prioritizes practical topics before sending up to eight titles and excerpts per search or feed to Cursor. It does not watch videos or read full articles. Cursor picks three distinct items and the CLI attaches the original links.

The CLI runs Cursor in a temporary workspace with project rules denying shell commands and file reads and writes. These rules depend on Cursor support and do not provide an OS sandbox.

If one feed fails, the CLI warns on stderr and uses the remaining sources. If it cannot produce three valid entries, it exits with status 1 and leaves stdout empty.

## Development

Run `npm run build` after editing linked source files. There are no runtime package dependencies.
