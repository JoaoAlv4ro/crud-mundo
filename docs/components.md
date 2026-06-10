# Componentes

Package: `@repo/ui` — raw `.tsx` files in `packages/ui/src/`. No build step; transpiled by Next.js.

---

## Button

```tsx
import { Button } from "@repo/ui/button";
```

**Props**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `"primary"` \| `"outline"` \| `"ghost"` \| `"danger"` | `"primary"` | Visual style |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | Button size |
| `asChild` | `boolean` | `false` | Renders children via Radix Slot (for links, etc.) |
| `className` | `string` | — | Extra Tailwind classes |
| Plus all native button HTML attributes. | | | |

**Usage**
```tsx
<Button variant="danger" size="sm" onClick={handleDelete}>
  Excluir
</Button>

<Button asChild>
  <Link href="/login">Entrar</Link>
</Button>
```

---

## Card

```tsx
import { Card } from "@repo/ui/card";
```

**Props**

| Prop | Type | Description |
|------|------|-------------|
| `children` | `ReactNode` | Card content |
| `className` | `string` | Extra Tailwind classes |

Renders `rounded-xl border border-gray-200 bg-white p-6 shadow-sm`.

---

## Input

```tsx
import { Input } from "@repo/ui/input";
```

**Props**

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Label text above the input |
| `error` | `string` | Error message below the input (turns border red) |
| `icon` | `ReactNode` | Icon rendered next to the label |
| `rightElement` | `ReactNode` | Element rendered inside the input on the right (e.g. eye toggle) |
| Plus all native input HTML attributes. | | |

---

## Select

```tsx
import { Select } from "@repo/ui/select";
```

**Props**

| Prop | Type | Description |
|------|------|-------------|
| `value` | `string` | Currently selected value |
| `onValueChange` | `(value: string) => void` | Callback |
| `items` | `{ value: string, label: string }[]` | Options |
| `placeholder` | `string` | Placeholder text |
| `label` | `string` | Label above the select |
| `error` | `string` | Error message |
| `disabled` | `boolean` | Disables the select |

Built on `@radix-ui/react-select`.

---

## Dialog

```tsx
import { Dialog } from "@repo/ui/dialog";
```

**Props**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Controls visibility |
| `onOpenChange` | `(open: boolean) => void` | Callback |
| `title` | `string` | Dialog title |
| `description` | `string` (optional) | Helper text |
| `children` | `ReactNode` | Content |

Built on `@radix-ui/react-dialog`. Includes close (X) button.

**Usage**
```tsx
<Dialog open={open} onOpenChange={setOpen} title="Confirmar" description="...">
  <div className="flex justify-end gap-3">
    <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
    <Button variant="danger" onClick={handleConfirm}>Confirmar</Button>
  </div>
</Dialog>
```
