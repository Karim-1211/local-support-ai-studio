# Phase 6.7 - Final Neon Dark Theme

This package provides a strong last-loaded CSS override to closely match the
selected neon dashboard design.

## Important

The CSS is loaded after all previous theme files, with high-specificity
selectors and `!important` only where required. This prevents older Phase 6,
6.5 and 6.6 styles from overriding the selected design.

## Merge

Stop Vite and run from the project root:

```powershell
Copy-Item `
  "C:\Users\islam\Downloads\local-support-ai-phase-6-7\*" `
  "." `
  -Recurse -Force
```

Restart:

```powershell
cd frontend
npm run dev
```

Then clear the old CSS cache:

```text
Ctrl + Shift + R
```

If Chrome still shows the old theme:

1. Open DevTools with F12.
2. Right-click the reload button.
3. Choose "Empty Cache and Hard Reload".

## Verification

- The center hero is a cyan-to-magenta bordered card.
- The hero heading uses a bright cyan-blue-violet-magenta gradient.
- Conversation titles are bright white.
- Active conversation has a glowing blue/violet border.
- The left and right panels use the same deep dark palette.
- Template cards have stronger contrast.
- Upload Source has a violet-to-blue gradient.
- The composer has a violet-blue neon border.
