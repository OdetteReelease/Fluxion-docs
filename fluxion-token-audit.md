# Fluxion Token Audit

Source analyzed: `figma-variables-grouped.md`

Goal: define a canonical Fluxion token map without generating code or UI yet.

## Canonical Scope

Included in the canonical map:

1. `primitives` -> source: `1. TailwindCSS V2` (`440` tokens)
2. `semantic` -> source: `2. Theme V2` (`371` tokens)
3. `modes` -> source: `3. Mode V2` (`132` tokens)
4. `custom` -> source: `4. Custom V2` (`26` tokens, accepted as stable/documentable)

Excluded from the canonical map for now:

- `Colors`
- `Typography`
- `Opacities`
- `Radius`
- `Spacing`

Reason: these 5 collections duplicate or conflict with the four main layers above and should be treated as legacy parallel sources until migrated or removed.

## Canonical Token Map

### 1. primitives

Source of truth: `1. TailwindCSS V2`

Canonical namespaces:

| Current source pattern | Canonical namespace |
| --- | --- |
| `tailwind colors/{family}/{step}` | `primitives.color.tailwind.{family}.{step}` |
| `spacing/{scale}` | `primitives.space.{scale}` |
| `width/w-{scale}` | `primitives.size.width.{scale}` |
| `height/h-{scale}` | `primitives.size.height.{scale}` |
| `line-height/leading-{scale}` | `primitives.lineHeight.{scale}` |
| `border-width/border` and `border-width/border-{n}` | `primitives.borderWidth.{n}` |
| `border-radius/rounded-{size}` | `primitives.radius.{size}` |
| `breakpoint/{key}` | `primitives.breakpoint.{key}` |
| `min-width/min-w-{key}` | `primitives.container.min.{key}` |
| `max-width/max-w-{key}` | `primitives.container.max.{key}` |

Notes:

- This group is correct as the primitive layer by source, but it is not fully primitive in implementation.
- `rounded-*`, `breakpoint/*`, `min-width/*`, and `max-width/*` currently alias values from `Theme V2`.
- Canonically they stay in `primitives`, but they should eventually resolve from primitive-owned values, not from the semantic layer.

Examples:

- `tailwind colors/emerald/400` -> `primitives.color.tailwind.emerald.400`
- `spacing/6` -> `primitives.space.6`
- `width/w-12` -> `primitives.size.width.12`
- `height/h-12` -> `primitives.size.height.12`
- `line-height/leading-6` -> `primitives.lineHeight.6`
- `border-radius/rounded-md` -> `primitives.radius.md`

### 2. semantic

Source of truth: `2. Theme V2`

Canonical namespaces:

| Current source pattern | Canonical namespace |
| --- | --- |
| `colors/{role}-{light|dark}` | `semantic.color.{role}.{light|dark}` |
| `colors/{group}-{variant}-{light|dark}` | `semantic.color.{group}.{variant}.{light|dark}` |
| `container/{key}` | `semantic.layout.container.{key}` |
| `breakpoint/{key}` | `semantic.layout.breakpoint.{key}` |
| `radius/{key}` | `semantic.radius.{key}` |
| `font/font-{family}` | `semantic.typography.font.family.{family}` |
| `font-weight/{weight}` | `semantic.typography.font.weight.{weight}` |
| `text/{scale}/{prop}` | `semantic.typography.scale.{scale}.{prop}` |
| `blur/{key}` | `semantic.effect.blur.{key}` |
| `shadow/...` | `semantic.effect.shadow...` |
| `drop-shadow/...` | `semantic.effect.dropShadow...` |
| `inset-shadow/...` | `semantic.effect.insetShadow...` |

Recommended semantic subgroups:

- `semantic.color.surface.*`
- `semantic.color.text.*`
- `semantic.color.border.*`
- `semantic.color.brand.1.*`
- `semantic.color.brand.2.*`
- `semantic.color.status.{success,warning,destructive,info}.*`
- `semantic.color.dataVis.chart.{1..7}`
- `semantic.color.chip.{1..18}.{foreground,background}`
- `semantic.layout.*`
- `semantic.radius.*`
- `semantic.typography.*`
- `semantic.effect.*`

Notes:

- `Theme V2` is currently overloaded. It mixes semantic UI roles with typography scales, layout, breakpoints, radius and effects.
- It is still the best semantic source today, but long term it should likely split into multiple collections or clearly segmented namespaces.

Examples:

- `colors/background-light` -> `semantic.color.surface.background.light`
- `colors/background-dark` -> `semantic.color.surface.background.dark`
- `colors/foreground-light` -> `semantic.color.text.primary.light`
- `colors/border-dark` -> `semantic.color.border.default.dark`
- `text/4xl/font-size` -> `semantic.typography.scale.4xl.fontSize`
- `radius/md` -> `semantic.radius.md`

### 3. modes

Source of truth: `3. Mode V2`

Canonical subset:

- `base/*` tokens
- `alpha/*` tokens

Quarantined subset:

- `custom/*` tokens inside `Mode V2`

Canonical namespaces:

| Current source pattern | Canonical namespace |
| --- | --- |
| `base/{role}` in `Light` mode | `modes.light.base.{role}` |
| `base/{role}` in `Dark` mode | `modes.dark.base.{role}` |
| `alpha/{step}` in `Light` mode | `modes.light.alpha.{step}` |
| `alpha/{step}` in `Dark` mode | `modes.dark.alpha.{step}` |

Notes:

- `Mode V2` is the resolver layer. It should expose the final light/dark choice for public consumption.
- `base/*` is good: it maps semantic meaning to a theme mode.
- `alpha/*` is acceptable as a mode-aware overlay layer.
- `custom/*` is not canonical yet. The names are unstable, encode logic in the token name, and should not be promoted as public API.

Examples:

- `Light > base/background` -> `modes.light.base.background`
- `Dark > base/background` -> `modes.dark.base.background`
- `Light > base/primary` -> `modes.light.base.primary`
- `Dark > alpha/40` -> `modes.dark.alpha.40`

### 4. custom

Source of truth: `4. Custom V2`

Accepted as canonical custom tokens because the names are stable, reusable, and documentable.

Canonical namespaces:

| Current source pattern | Canonical namespace |
| --- | --- |
| `container-padding-x` | `custom.layout.container.padding.x` |
| `section-padding-y` | `custom.layout.section.padding.y` |
| `section-title-gap-{size}` | `custom.layout.sectionTitle.gap.{size}` |
| `heading-{size}/font-family` | `custom.typography.heading.{size}.fontFamily` |
| `heading-{size}/font-size` | `custom.typography.heading.{size}.fontSize` |
| `heading-{size}/font-weight` | `custom.typography.heading.{size}.fontWeight` |
| `heading-{size}/line-height` | `custom.typography.heading.{size}.lineHeight` |
| `heading-{size}/letter-spacing` | `custom.typography.heading.{size}.letterSpacing` |

Mode interpretation:

- `Desktop` = viewport mode, not color mode
- `Mobile` = viewport mode, not color mode

Notes:

- All `26` tokens from `Custom V2` are stable enough to keep.
- This collection is clean and focused compared with the rest.
- It should remain a small product-specific layer on top of the shared system.

Examples:

- `Desktop > heading-xl/font-size` -> `custom.typography.heading.xl.fontSize`
- `Mobile > heading-xl/font-size` -> same canonical token with a different viewport mode value
- `Desktop > section-title-gap-lg` -> `custom.layout.sectionTitle.gap.lg`

## Legacy Collections Outside the Canonical Map

These collections should not be used as new sources of truth:

| Collection | Why it stays out |
| --- | --- |
| `Colors` | Duplicates the palette/role space already covered by `TailwindCSS V2`, `Theme V2`, and `Mode V2` |
| `Typography` | Duplicates font family, size, weight, and line-height already present in `Theme V2` and `Custom V2` |
| `Opacities` | Naming/value scale is inconsistent and duplicates `TailwindCSS V2` opacity semantics |
| `Radius` | Duplicates `Theme V2` radius values with a different scale |
| `Spacing` | Duplicates `TailwindCSS V2` spacing values with a smaller parallel scale |

## Naming Issues, Typos, Duplicates, Inconsistencies

### Critical

1. `border-width/border-7` in `TailwindCSS V2` has value `6`, which looks like a typo or a duplicated value.
2. `Opacities` is internally inconsistent: `Opacity-100 = 10`, `Opacity-900 = 90`. The names imply a `100..900` scale while the values behave like `10..90`.
3. `Mode V2/custom/*` contains unstable token names with spaces, colons, backslashes, and embedded transformation logic.

### High

1. Mixed decimal naming:
   - `spacing/0-5`
   - `width/w-0,5`
   - `height/h-0,5`

   This should be one convention only.

2. `custom/bakground-brand-1-950` has a typo: `bakground` -> `background`.
3. `colors/brand-2-darken-dark` is inconsistent with `colors/brand-2-variant-light`.
4. Primitive tokens depend on semantic tokens:
   - `border-radius/rounded-*` -> `radius/*`
   - `breakpoint/*` -> `breakpoint/*`
   - `min-width/*`, `max-width/*` -> `container/*`

   This breaks the expected direction of dependency.

### Medium

1. `Theme V2` mixes too many concerns in one collection:
   - color roles
   - breakpoints
   - containers
   - radius
   - typography
   - shadows/effects

2. Platform-specific suffixes appear inside semantic tokens:
   - `colors/card-dark-web`
   - `colors/card-light-web`

   Platform targeting should ideally be handled by modes, platform variants, or component usage, not by general semantic names.

3. `Mode V2/custom/*` names encode both source and target states inside one token name:
   - `custom/blue-500 dark:blue-600`
   - `custom/destructive\20 dark:destructive\40`
   - `custom/outline\10 dark:outline\20`

   These are not stable public names.

4. `Colors/Basic/White` is inconsistent with the rest of the `Colors` collection, which otherwise follows role-scale naming.

### Low

1. `tailwind colors/base/transparent` uses `#FFFFFF00`. It is technically transparent, but semantically it is clearer to document it simply as transparent rather than "transparent white".
2. `Custom V2` uses `Desktop` and `Mobile` as Figma modes. That is acceptable, but these are viewport modes, not theme modes, so they should be documented that way.

## Duplicate and Overlap Matrix

| Domain | Overlapping sources | Canonical decision |
| --- | --- | --- |
| Color palette | `TailwindCSS V2`, `Colors` | Use `TailwindCSS V2` for palette primitives; treat `Colors` as legacy |
| Semantic color roles | `Theme V2`, `Mode V2`, partly `Colors` | Use `Theme V2` for semantic intent and `Mode V2` for light/dark resolution |
| Spacing | `TailwindCSS V2`, `Spacing`, `Custom V2` | Use `TailwindCSS V2`; `Custom V2` may alias it; `Spacing` is legacy |
| Radius | `Theme V2`, `TailwindCSS V2`, `Radius` | Use `Theme V2` as source, keep `TailwindCSS V2` aliases, deprecate `Radius` |
| Typography | `Theme V2`, `Typography`, `Custom V2` | Use `Theme V2` for shared type scales, `Custom V2` for product presets, `Typography` is legacy |
| Opacity | `TailwindCSS V2`, `Mode V2 alpha`, `Opacities` | Use `TailwindCSS V2` for numeric opacity and `Mode V2 alpha` for mode overlays; `Opacities` is legacy |
| Breakpoints/containers | `Theme V2`, `TailwindCSS V2`, `Custom V2` | Use `Theme V2` as semantic/layout source, document `TailwindCSS V2` as alias layer, keep `Custom V2` as consumer layer |

## Canonical Fluxion Token Policy

Use this dependency order only:

1. `primitives`
2. `semantic`
3. `modes`
4. `custom`

Allowed direction:

- `semantic` may reference `primitives`
- `modes` may reference `semantic`
- `custom` may reference `semantic`, `modes`, or `primitives`

Avoid:

- `primitives` referencing `semantic`
- `modes` carrying unstable `custom/*` names
- parallel legacy collections becoming active sources again

## Recommended Immediate Cleanup

1. Fix `border-width/border-7`.
2. Rename `custom/bakground-brand-1-950`.
3. Standardize decimal token naming across width, height, and spacing.
4. Rename `colors/brand-2-darken-dark` to match the `variant` pattern.
5. Freeze `Mode V2/custom/*` as non-canonical until renamed.
6. Mark `Colors`, `Typography`, `Opacities`, `Radius`, and `Spacing` as legacy in documentation.

## One-Line Conclusion

Fluxion already has a usable 4-layer token architecture, but it is currently blurred by cross-layer aliases, legacy duplicate collections, and unstable naming inside `Mode V2/custom/*`.
