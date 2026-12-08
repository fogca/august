# Coin lab — TF GODET Sans in metal

A fictional currency, the PARADISE coinage, struck in PARADISE Sans and rendered
in 3D in the browser: the case study's stills, films and its "strike your own"
coin. It lives outside the site's build; the engine is `src/lib/coins/`.

## Run it

```sh
npx vite --config lab/coins/vite.config.ts      # http://localhost:3200
```

Each scene is a URL. In a browser it plays in real time (add `LAB_HMR=1` before
the command for live reload while editing).

| Scene                     | What it shows                                                | Useful parameters                                                                                                        |
| ------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `?scene=lineup`           | The seven coins, 1 (Thin) to 100 (Black)                     | `face=reverse`, `flip=1`, `finish=`, `labels=0`                                                                          |
| `?scene=inspect&coin=100` | One coin (`1`…`100`, or `medal`)                             | `face=reverse`, `env=`, `finish=`, `tilt=`, `pitch=`, `yaw=`, `fill=`, `cx=`/`cy=` (close-up, mm), `sweep=` (light pass) |
| `?scene=restrike`         | One proof coin struck along the weight axis, 100 → 900 → 100 | `metal=`, `finish=`, `env=`                                                                                              |
| `?scene=medal`            | The cast medal on a plaster wall                             | `face=reverse`, `luster=`, `light=`, `wall=`                                                                             |
| `?scene=hoard`            | 27 tokens A–Z & from Thin to Black, turning to lowercase     | `cols=`, `finish=`                                                                                                       |
| `?scene=plates`           | The drawings for the dies, all fourteen faces                | `stroke=`                                                                                                                |
| `?scene=svg&coin=50`      | A face's SVG, flat (for checking type)                       | `face=reverse`                                                                                                           |
| `?scene=ball&env=noir`    | A mirror ball: where an environment's lights are             | `r=` (roughness)                                                                                                         |

Common: `res=` (texture pixels per face, 1024–4096), `quality=low|medium|high`
(mesh density), `env=noir|cameo|atelier|warm`,
`finish=proof|mint|circulated|artefact|antique`, `exposure=`, `bg=` (hex).

## Render

With the server running:

```sh
bash lab/coins/render-all.sh stills     # or films, or all; a name prefix as 2nd argument
```

Stills are drawn at twice the size and scaled down; films are 25 fps and keep
their frames (`out/<name>.frames/`), so a stopped film resumes. Without a GPU
Chromium draws in software: a still takes seconds, a film minutes.
`render.mjs` renders any one scene: `node lab/coins/render.mjs still|film '<query>' <out>`.

## The case study page

```sh
node lab/coins/build-artifact.mjs [--local]
```

Builds `out/case-study/index.html` from `case-study/page.html`: the font
embedded, the strike script bundled (three.js from jsDelivr, or copied beside
the page with `--local`), and the renders copied to `media/`.

## Where things are

- `src/lib/coins/designs.ts` — the coinage: denominations, weights, metals,
  shapes, legends; the medal; the weight coin.
- `src/lib/coins/coin.ts` — from a description to a coin (relief, finish, meshes).
- `src/lib/coins/svg.ts` — faces as SVG, legends on `<textPath>`.
- `src/lib/coins/relief.ts` — distance transform, blur, noise, normals.
- `src/lib/coins/metals.ts`, `studio.ts` — metals, finishes, lighting.
- `lab/coins/scenes.ts` — the scenes above; `strike.ts` — the strike panel.
