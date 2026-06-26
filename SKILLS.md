# Design skills

Installed to [`.agents/skills/`](.agents/skills/) for Cursor and compatible agents:

| Skill | Path | Use when |
|-------|------|----------|
| Taste Skill v2 | `design-taste-frontend` | Anti-slop direction, redesign audits, pre-flight checks |
| UI/UX Pro Max | `ui-ux-pro-max` | Accessibility, touch targets, interaction patterns |
| Frontend Design | `frontend-design` | Typography, palette, distinctive layout choices |

Re-install or update:

```bash
npx skills add Leonxlnx/taste-skill --skill design-taste-frontend
npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max
npx skills add anthropics/skills --skill frontend-design
```

## Design read for this app

**Reading this as:** developer utility for knowledge workers converting files for text-only LLMs, with a precise workshop language, leaning toward custom tokens + Tailwind + restrained motion.

**Signature element:** Model-ready check strip (readability verdict + token metrics).

**Dials:** variance 6 · motion 4 · density 5

References:

- [Taste Skill](https://www.tasteskill.dev/)
- [ui-ux-pro-max](https://www.skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max)
- [frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
