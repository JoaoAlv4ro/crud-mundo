# Components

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

Renders a rounded white card with border, shadow, and `p-6` padding.

**Usage**
```tsx
<Card className="max-w-md">
  <p>Conteúdo</p>
</Card>
```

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
| `rightElement` | `ReactNode` | Element rendered inside the input on the right (e.g. eye toggle for password) |
| Plus all native input HTML attributes. | | |

**Usage**
```tsx
<Input
  label="Email"
  icon={<Mail size={18} />}
  placeholder="seu@email.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={emailError}
/>

<Input
  label="Senha"
  type={showPassword ? "text" : "password"}
  rightElement={
    <button onClick={() => setShowPassword(!showPassword)}>
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  }
/>
```

---

## Dialog

```tsx
import { Dialog } from "@repo/ui/dialog";
```

**Props**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Controls visibility |
| `onOpenChange` | `(open: boolean) => void` | Callback when open state changes |
| `title` | `string` | Dialog title |
| `description` | `string` (optional) | Helper text below the title |
| `children` | `ReactNode` | Action buttons / content |

Built on `@radix-ui/react-dialog`. Includes a close (X) button in the header.

**Usage**
```tsx
const [open, setOpen] = useState(false);

<Dialog
  open={open}
  onOpenChange={setOpen}
  title="Confirmar exclusão"
  description="Esta ação não pode ser desfeita."
>
  <div className="flex justify-end gap-3">
    <Button variant="outline" onClick={() => setOpen(false)}>
      Cancelar
    </Button>
    <Button variant="danger" onClick={handleConfirm}>
      Excluir
    </Button>
  </div>
</Dialog>
```
