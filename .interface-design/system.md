# Sistema de diseño — Inventario

## Dirección
**"Almacén de precisión"** — Cálido, confiable, preciso. La estética de un depósito bien organizado: formularios de papel, estanterías metálicas, etiquetas claras. No genérico, no corporativo.

## Tipografía
- **Font:** Plus Jakarta Sans (variable, weights 300–800)
- **Variable CSS:** `--font-jakarta` → `--font-sans`
- **Números:** `font-variant-numeric: tabular-nums` + `font-feature-settings: 'tnum' 1`
- **Escalas:**
  - Labels de tabla / metadata: `text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60`
  - Body / filas: `text-[13px]`
  - Números de stock (datos): `text-sm font-bold tabular-nums`
  - Stats grandes: `text-2xl font-700 tracking-tight`
  - Headers de página: `text-sm font-semibold`

## Paleta (OKLCH)
```
--background:    oklch(0.984 0.004 86)   /* warm off-white */
--card:          oklch(1 0 0)            /* blanco puro en bg cálido */
--foreground:    oklch(0.179 0.011 56)   /* stone-900 cálido */
--muted-fg:      oklch(0.553 0.013 58)   /* stone-500 */
--border:        oklch(0.878 0.008 70)   /* warm stone-200 */
--primary:       oklch(0.693 0.158 63)   /* amber-600 */
--primary-fg:    oklch(1 0 0)
--ring:          oklch(0.693 0.158 63 / 35%)
--sidebar:       = --background          /* mismo fondo, sin salto visual */
```

## Profundidad
**Borders-only** — sin sombras dramáticas. Una sola sombra sutil `shadow-sm` en el card del login.
- Bordes estándar: `border-border/60` (60% opacity para suavidad)
- Separadores internos: `border-border/40`

## Radio
`0.5rem` base (más preciso que el default de 0.625rem).

## Sidebar
- Mismo `--background` que el contenido (no cambia de color)
- Borde derecho: `border-r border-border/60`
- Items activos: `bg-sidebar-accent text-sidebar-accent-foreground font-semibold` (amber tint 10%)
- Items hover: `hover:bg-muted hover:text-foreground`
- Altura de items: `h-9 rounded-md px-3 text-[13px]`
- Footer usuario: avatar con iniciales en `bg-primary/10 text-primary`

## Headers de página
Patrón consistente en todas las páginas:
```tsx
<header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
  <SidebarTrigger className="text-muted-foreground" />
  <Separator orientation="vertical" className="h-4 bg-border/60" />
  <h1 className="text-sm font-semibold text-foreground flex-1">Título</h1>
  {/* acciones a la derecha */}
</header>
```

## Badges / Pills
- Categoría: `rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground`
- Stock bajo: `rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700`
- Entrada: `rounded-full bg-emerald-50 text-emerald-700`
- Salida: `rounded-full bg-red-50 text-red-600`
- Ajuste: `rounded-full bg-sky-50 text-sky-700`

## Tablas
- Contenedor: `rounded-xl border border-border/60 bg-card overflow-hidden`
- Header row: `hover:bg-transparent`
- Data rows: `hover:bg-muted/40 border-border/40`
- Header cells: `text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10`

## Cards de stats
```tsx
<div className="rounded-xl border border-border/60 bg-card px-5 py-4 flex items-start gap-4">
  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
    <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
  </div>
  <div>
    <p className="text-[12px] font-medium text-muted-foreground leading-none mb-2">Label</p>
    <p data-slot="stat" className="text-2xl font-700 leading-none tracking-tight">0</p>
  </div>
</div>
```

## Botones con Link (Base UI)
```tsx
<Button render={<Link href="..." />} nativeButton={false}>
  Texto
</Button>
```
**⚠️ Siempre incluir `nativeButton={false}` cuando render no es un `<button>` nativo.**
