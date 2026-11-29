#!/usr/bin/env bash
# PreToolUse (Edit|Write|MultiEdit|NotebookEdit): refuse edits to secrets, lockfiles and generated code.
f=$(jq -r '.tool_input.file_path // .tool_input.notebook_path // empty')
[ -n "$f" ] || exit 0
base=$(basename "$f")
reason=""
case "$base" in
      .env.example | .env.sample) ;;
      .env | .env.*) reason="$base obsahuje tajné klíče (Convex/Better Auth/Resend). Uprav ho ručně." ;;
      bun.lock) reason="bun.lock se mění jen přes 'bun install' / 'bun add'." ;;
esac
case "$f" in
      */convex/_generated/*) reason="convex/_generated/ generuje 'convex dev' – změny by se přepsaly. Uprav zdrojový soubor v packages/convex/convex/." ;;
      */routeTree.gen.ts) reason="routeTree.gen.ts generuje TanStack Router plugin – uprav soubory v apps/web/src/routes/." ;;
esac
if [ -n "$reason" ]; then
      echo "Blokováno: $reason" >&2
      exit 2
fi
exit 0
