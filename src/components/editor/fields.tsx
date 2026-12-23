import { Check, ChevronsUpDown, X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-2">
      {htmlFor ? <Label htmlFor={htmlFor}>{label}</Label> : <p className="text-[0.95rem] font-semibold leading-none">{label}</p>}
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export const chip =
  "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 text-left text-[0.95rem] font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring cursor-pointer";
export const chipOn = "border-primary bg-primary text-primary-foreground";
export const chipOff = "border-input bg-card text-foreground hover:bg-accent";

/** Botões de escolha única: tocar de novo desmarca quando `allowEmpty`. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
  allowEmpty,
  render,
}: {
  options: readonly T[];
  value: T | "";
  onChange: (value: T | "") => void;
  label: string;
  allowEmpty?: boolean;
  render?: (option: T) => string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            className={cn(chip, on ? chipOn : chipOff)}
            onClick={() => onChange(on && allowEmpty ? "" : o)}
          >
            {on && <Check className="size-4 shrink-0" aria-hidden="true" />}
            {render ? render(o) : o}
          </button>
        );
      })}
    </div>
  );
}

/** Botões de múltipla escolha. */
export function MultiChips({ options, value, onChange, label }: { options: readonly string[]; value: string[]; onChange: (value: string[]) => void; label: string }) {
  const extras = value.filter((v) => !options.includes(v));
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {[...options, ...extras].map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            className={cn(chip, on ? chipOn : chipOff)}
            onClick={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}
          >
            {on && <Check className="size-4 shrink-0" aria-hidden="true" />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

export interface PickOption {
  value: string;
  label: string;
}

/** Lista com busca. Com `allowCustom`, aceita também o texto digitado. */
export function SearchPick({
  options,
  onPick,
  placeholder,
  buttonLabel,
  allowCustom,
  selected,
}: {
  options: PickOption[];
  onPick: (value: string) => void;
  placeholder: string;
  buttonLabel: string;
  allowCustom?: boolean;
  selected?: string[];
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const id = useId();
  const custom = text.trim();
  const showCustom = allowCustom && custom !== "" && !options.some((o) => o.label.toLowerCase() === custom.toLowerCase());
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open} aria-label={buttonLabel} className="h-auto min-h-11 w-full justify-between whitespace-normal bg-card text-left font-medium">
          <span className="min-w-0">{buttonLabel}</span>
          <ChevronsUpDown className="opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72 p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder} value={text} onValueChange={setText} className="text-base" />
          <CommandList className="max-h-72">
            {!showCustom && <CommandEmpty>Nada encontrado.</CommandEmpty>}
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  onSelect={() => {
                    onPick(o.value);
                    setOpen(false);
                    setText("");
                  }}
                  className="py-2.5 text-base"
                >
                  <Check className={cn("shrink-0", selected?.includes(o.value) ? "opacity-100" : "opacity-0")} aria-hidden="true" />
                  {o.label}
                </CommandItem>
              ))}
              {showCustom && (
                <CommandItem
                  value={`usar ${custom}`}
                  forceMount
                  onSelect={() => {
                    onPick(custom);
                    setOpen(false);
                    setText("");
                  }}
                  className="py-2.5 text-base font-semibold"
                >
                  Usar “{custom}”
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function RemovableTags({ items, onRemove, empty }: { items: string[]; onRemove: (item: string) => void; empty?: string }) {
  if (items.length === 0) return empty ? <p className="text-sm text-muted-foreground">{empty}</p> : null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="inline-flex items-center gap-1 rounded-full bg-secondary py-1 pl-3.5 pr-1 text-[0.95rem] font-medium text-secondary-foreground">
          {item}
          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`Remover ${item}`}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full hover:bg-background/70 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
