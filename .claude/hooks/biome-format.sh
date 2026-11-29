#!/usr/bin/env bash
# PostToolUse (Edit|Write): format + safe-fix the edited file with Biome.
# Never blocks: lint errors that Biome can't auto-fix are left for `bun run format-and-lint`.
f=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty')
[ -n "$f" ] || exit 0
case "$f" in
      *.ts | *.tsx | *.js | *.jsx | *.mjs | *.cjs | *.json | *.jsonc | *.css) ;;
      *) exit 0 ;;
esac
case "$f" in
      */node_modules/* | */_generated/* | */routeTree.gen.ts | */bun.lock) exit 0 ;;
esac
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
bunx biome check --write --no-errors-on-unmatched "$f" >/dev/null 2>&1 || true
exit 0
