# DistrictReady

Independent K-12 technology deployment studio for a GoGuardian solutions engineering demonstration. Built by Jedidiah Kudaisi.

DistrictReady is a public interactive demo. There is no login. Districts, students, and teachers are fictional. Readiness scores use an independent methodology and are not a GoGuardian assessment.

Not affiliated with or endorsed by GoGuardian.

## Workspaces

1. **Discovery** scores a district and downloads a multi-section PDF proposal.
2. **Policy Simulator** puts GoGuardian Admin and a Teacher Focus Scene on a simulated Chromebook, including the rule that a Scene cannot override an Admin block.
3. **Troubleshooting Lab** walks five support incidents. The header view changes the stakeholder explanation.
4. **Architecture** is a clickable deployment diagram.
5. **Command Center** is the rollout snapshot for the district currently loaded in Discovery.

The header toggle, School Principal or IT Administrator, changes the language in every workspace.

## Run locally

```bash
npm install
npm run dev
```

GitHub Pages export, served at https://jkudaisi.github.io/district-ready/:

```bash
npm run build
```

`next build` writes a static site to `out/`. Publish those files, including `.nojekyll`, as the site root for the `district-ready` project page.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, `@xyflow/react`, `framer-motion`, `lucide-react`, and `jspdf`. No backend.
