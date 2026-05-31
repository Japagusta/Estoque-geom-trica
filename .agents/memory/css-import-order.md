---
name: CSS import order
description: Google Fonts @import must come before Tailwind imports
---

**Rule:** In a Tailwind v4 CSS file, `@import url(...)` for Google Fonts must be the FIRST line, before `@import "tailwindcss"` and `@import "tw-animate-css"`.

**Why:** PostCSS requires `@import` rules to precede all other statements. Tailwind v4 uses PostCSS and will throw a build error if it finds `@import url(...)` after the Tailwind import directives.

**Correct order:**
```css
@import url('https://fonts.googleapis.com/...');
@import "tailwindcss";
@import "tw-animate-css";
```
