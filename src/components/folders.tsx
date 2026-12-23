import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Folder as FolderIcon, FolderPlus, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { chip, chipOff, chipOn } from "@/components/editor/fields";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  createFolder,
  deleteFolder,
  FOLDER_NAME_MAX,
  foldersQuery,
  NO_FOLDER,
  renameFolder,
  type Folder,
  type FolderFilter,
} from "@/lib/folders";
import { cn } from "@/lib/utils";

/** Atualiza tudo o que mostra pastas ou contagens depois de uma mudança. */
function useRefreshFolders() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["folders"] }),
      queryClient.invalidateQueries({ queryKey: ["documents"] }),
      queryClient.invalidateQueries({ queryKey: ["document"] }),
    ]);
  };
}

/** Janela para dar nome a uma pasta nova ou renomear uma existente. */
function FolderNameDialog({
  open,
  onOpenChange,
  clinicId,
  folder,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clinicId: string;
  folder?: Folder;
  onCreated?: (folder: Folder) => void;
}) {
  const refresh = useRefreshFolders();
  const [name, setName] = useState(folder?.name ?? "");
  const save = useMutation({
    mutationFn: async () => {
      if (folder) {
        await renameFolder(folder.id, name);
        return null;
      }
      return createFolder(clinicId, name);
    },
    onSuccess: async (created) => {
      await refresh();
      onOpenChange(false);
      setName("");
      toast.success(created ? `Pasta “${created.name}” criada.` : "Pasta renomeada.");
      if (created) onCreated?.(created);
    },
    onError: (e) =>
      toast.error(e instanceof Error && e.message.startsWith("Já existe") ? e.message : "Não foi possível salvar a pasta."),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return void toast.error("Dê um nome à pasta.");
    save.mutate();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) setName(folder?.name ?? "");
        onOpenChange(o);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{folder ? "Renomear pasta" : "Nova pasta"}</DialogTitle>
          <DialogDescription>
            {folder ? "O novo nome vale para todos os documentos da pasta." : "Use pastas para separar os documentos, por exemplo por convênio ou por tipo de atendimento."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="folder-name">Nome da pasta</Label>
            <Input
              id="folder-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Convênio Unimed"
              maxLength={FOLDER_NAME_MAX}
              autoComplete="off"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Salvando..." : folder ? "Renomear" : "Criar pasta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Fileira de pastas do Histórico: filtra a lista e permite criar, renomear e excluir pastas. */
export function FolderBar({
  clinicId,
  value,
  onChange,
  isOwner,
}: {
  clinicId: string;
  value: FolderFilter | undefined;
  onChange: (value: FolderFilter | undefined) => void;
  isOwner: boolean;
}) {
  const folders = useQuery(foldersQuery(clinicId));
  const refresh = useRefreshFolders();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Folder | null>(null);
  const [removing, setRemoving] = useState<Folder | null>(null);

  const remove = useMutation({
    mutationFn: (folder: Folder) => deleteFolder(folder.id),
    onSuccess: async (_, folder) => {
      if (value === folder.id) onChange(undefined);
      setRemoving(null);
      await refresh();
      toast.success("Pasta excluída. Os documentos dela foram para “Sem pasta”.");
    },
    onError: () => toast.error("Não foi possível excluir a pasta."),
  });

  if (folders.isError) return null; // a lista de documentos continua funcionando sem as pastas
  const list = folders.data?.folders ?? [];
  const pick = (v: FolderFilter | undefined) => onChange(value === v ? undefined : v);

  return (
    <div role="group" aria-label="Pastas" className="flex flex-wrap items-center gap-2">
      <button type="button" aria-pressed={!value} className={cn(chip, !value ? chipOn : chipOff)} onClick={() => onChange(undefined)}>
        {!value && <Check className="size-4 shrink-0" aria-hidden="true" />}
        Todos
      </button>
      {list.map((f) => {
        const on = value === f.id;
        return (
          <span key={f.id} className="inline-flex items-center">
            <button
              type="button"
              aria-pressed={on}
              className={cn(chip, on ? chipOn : chipOff, on && "rounded-r-none pr-3")}
              onClick={() => pick(f.id)}
            >
              <FolderIcon className="size-4 shrink-0" aria-hidden="true" />
              <span className="max-w-[14rem] truncate">{f.name}</span>
              <span className={cn("tabular-nums", on ? "opacity-90" : "text-muted-foreground")}>{f.total}</span>
            </button>
            {on && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Opções da pasta ${f.name}`}
                    className={cn(chip, chipOn, "rounded-l-none border-l-primary-foreground/30 px-2.5")}
                  >
                    <MoreHorizontal className="size-4" aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem className="py-2.5 text-base" onSelect={() => setRenaming(f)}>
                    <Pencil aria-hidden="true" /> Renomear
                  </DropdownMenuItem>
                  {isOwner && (
                    <DropdownMenuItem className="py-2.5 text-base text-destructive focus:text-destructive" onSelect={() => setRemoving(f)}>
                      <Trash2 aria-hidden="true" /> Excluir pasta
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </span>
        );
      })}
      {folders.data && (
        <button
          type="button"
          aria-pressed={value === NO_FOLDER}
          className={cn(chip, value === NO_FOLDER ? chipOn : chipOff)}
          onClick={() => pick(NO_FOLDER)}
        >
          Sem pasta
          <span className={cn("tabular-nums", value === NO_FOLDER ? "opacity-90" : "text-muted-foreground")}>{folders.data.withoutFolder}</span>
        </button>
      )}
      <button type="button" className={cn(chip, "border-dashed border-primary/60 bg-transparent font-semibold text-primary hover:bg-accent")} onClick={() => setCreating(true)}>
        <FolderPlus className="size-4 shrink-0" aria-hidden="true" /> Nova pasta
      </button>

      <FolderNameDialog open={creating} onOpenChange={setCreating} clinicId={clinicId} onCreated={(f) => onChange(f.id)} />
      {renaming && (
        <FolderNameDialog
          key={renaming.id}
          open
          onOpenChange={(o) => !o && setRenaming(null)}
          clinicId={clinicId}
          folder={renaming}
        />
      )}
      <AlertDialog open={Boolean(removing)} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir a pasta “{removing?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Os documentos desta pasta não serão apagados: eles voltam para “Sem pasta”.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => removing && remove.mutate(removing)} disabled={remove.isPending}>
              Excluir pasta
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const NEW_FOLDER = "__nova";

/** Seletor de pasta (com "Sem pasta" e "Nova pasta..."), para o documento e a tela de criação. */
export function FolderSelect({
  clinicId,
  value,
  onChange,
  id,
  disabled,
  className,
}: {
  clinicId: string;
  value: string | null;
  onChange: (folderId: string | null) => void;
  id?: string;
  disabled?: boolean;
  className?: string;
}) {
  const folders = useQuery(foldersQuery(clinicId));
  const [creating, setCreating] = useState(false);
  const list = folders.data?.folders ?? [];
  return (
    <>
      <Select
        value={value ?? NO_FOLDER}
        disabled={disabled || folders.isPending || folders.isError}
        onValueChange={(v) => {
          if (v === NEW_FOLDER) return setCreating(true);
          onChange(v === NO_FOLDER ? null : v);
        }}
      >
        <SelectTrigger id={id} className={cn("h-11 min-w-48 bg-card text-base", className)}>
          <SelectValue placeholder="Sem pasta" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_FOLDER} className="py-2.5 text-base">
            Sem pasta
          </SelectItem>
          {list.map((f) => (
            <SelectItem key={f.id} value={f.id} className="py-2.5 text-base">
              {f.name}
            </SelectItem>
          ))}
          <SelectSeparator />
          <SelectItem value={NEW_FOLDER} className="py-2.5 text-base font-semibold text-primary">
            + Nova pasta...
          </SelectItem>
        </SelectContent>
      </Select>
      <FolderNameDialog open={creating} onOpenChange={setCreating} clinicId={clinicId} onCreated={(f) => onChange(f.id)} />
    </>
  );
}

/** Etiqueta pequena com o nome da pasta, para a lista de documentos. */
export function FolderTag({ name }: { name: string }) {
  return (
    <span className="inline-flex max-w-[10rem] items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
      <FolderIcon className="size-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{name}</span>
    </span>
  );
}
