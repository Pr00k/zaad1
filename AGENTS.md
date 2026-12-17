<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Keep user-visible Arabic and English wording in the shared translation dictionaries so labels stay consistent across pages.
- Add new default vaults through versioned local-store migrations with zero balance and zero allocation to preserve existing financial data and intentional deletions.
- Synchronize one validated financial snapshot per account with an atomic revision precondition; keep account caches and guest persistence separate to prevent partial financial updates and identity leaks.
- Record exact per-vault transaction allocations in hundredths so undo remains accurate after allocation changes.
- Read versioned persisted snapshots before applying store state; recover account-only snapshots conservatively when a sync cache is missing to avoid losing local money or reviving deleted defaults.
- Keep remote MCP tools read-only under src/lib/mcp with verified OAuth caller identity and existing RLS; never expose guest storage or bypass financial snapshot writes.
- Register browser-local tools in the owning screen with useWebMCP and static fail-open telemetry; keep them separate from the remote MCP catalog.
- Preserve canonical local consent return paths across password, signup and Google login so authorization requests survive sign-in.
- Installment plans live in the financial snapshot and record each payment as an expense transaction linked by installment index, so undo, sync and duplicate-payment protection stay consistent.
- Reconstruct balance history backward from actual vault balances in hundredths using local dates, including goal deductions; render all seven days and reverse the timeline for RTL languages.
- Keep native Capacitor dependencies and generated Android/iOS projects isolated in mobile; the shell loads the HTTPS published app because SSR and MCP require hosted server execution. Never embed private credentials or weaken WebView transport security.
- Use manifest-only home-screen installation; do not add an offline service worker without explicit offline-shell requirements.
- Build Android CI from the isolated mobile lockfile and Gradle wrapper, syncing only Android and uploading a debug-signed APK; this preserves hosted features without requiring production signing secrets.
- Receipt scanning uses an authenticated server function with validated image/consent and streamed structured AI output; keep the editable review separate from financial writes to prevent unintended deductions.
- Receipt images are resized locally and sent only after explicit provider consent, never persisted; currency mismatches must not copy amounts or convert money implicitly.

- Calculate new installment durations from total minus previously paid down payment in hundredths; cap the final payment at the exact remainder, preserve legacy plans, and never deduct down payments on plan save to avoid double charging.
