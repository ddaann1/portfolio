---
name: "Danilo Faria — Portfólio Editorial & Arquivo Visual 3D"
surface: showcase
dials:
  variance: 8
  motion: 8
  density: 4
design-tokens:
  colors:
    fundo: "#09090b"
    superficie: "#121215"
    rebaixo: "#18181c"
    tinta: "#f4f4f5"
    tinta-2: "#a1a1aa"
    tinta-3: "#8c8c96"
    acao: "#f4f4f5"
    acao-hover: "#ffffff"
    acao-texto: "#09090b"
    ok: "#34d399"
  fonts:
    display: "Space Grotesk"
    body: "Inter"
    mono: "JetBrains Mono"
  radii:
    sm: "4px"
    frame: "8px"
    card: "14px"
    pill: "999px"
---

# Design System: Danilo Faria (Obsidian Darkroom & 3D Spatial Archive)

Sistema editorial monocromático escuro em `#09090B` / `#121215` com prata fosca (`#F4F4F5` / `#A1A1AA`) e único ponto de status `#34D399`.

## Arquitetura Atual

- **Fumaça Fotográfica P&B Interativa (`src/components/three/SpatialBackdropScene.tsx`):** shader GLSL em tela cheia com ruído gradiente de 6 oitavas + filamentos `ridgedFbm` + trilha fluida de 16 nós que reage ao mouse, toque e scroll; pausa automaticamente quando `document.hidden` e cai para gradiente estático em `prefers-reduced-motion: reduce` ou erro WebGL (`WebGLErrorBoundary`).
- **Galerias 3D Espaciais (`Projects3DGallery.tsx` e `Archive3DGallery.tsx`):** modo padrão `3D Espacial` em Publicidade e Fotografia com loop circular simétrico, texturas `.webp`, trava `jumpDist` contra salto de wrap, navegação por teclado (`ArrowLeft`/`ArrowRight`/`Enter`) e alternância para `Grade Editorial` / `Folha Masonry`.
- **Modais Acessíveis com Focus Trap (`src/lib/useDialogFocusTrap.ts`):** `ProjectCaseModal` (slides 16:9 + tela cheia + Vídeo Case MP4 com fallback iOS), `VideoTheaterModal` (Showreel 0:18), `PhotoLightbox` e `CommandPalette` (`⌘K` / `Ctrl+K` conectado a cases, fotos, Showreel, cópia de e-mail e som).
- **Áudio Tátil Mecânico Opt-in (`src/lib/sound.ts`):** inicia silenciado por padrão; ao ativar na barra superior, sintetiza cliques secos de obturador/abertura em Web Audio API pura.
- **Processo Criativo & Contato:** processo em 4 etapas semântico responsivo (`CreativePipelineDiagram.tsx`) e grade de contato 2×2 com cópia de e-mail confiável (`clipboard.ts`) e botão direto para WhatsApp.
