import { queryOptions } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// A tabela `folders` e a coluna `documents.folder_id` são criadas pelo Lovable.
// Enquanto os tipos gerados (types.ts) não as conhecem, estas consultas usam o
// cliente sem tipos. Quem decide o que cada pessoa pode fazer é o banco (RLS).
export const untypedDb = supabase as unknown as SupabaseClient;

export interface Folder {
  id: string;
  clinic_id: string;
  name: string;
  color: string | null;
  created_at: string;
}
export interface FolderWithCount extends Folder {
  total: number;
}

/** Valor do filtro `?pasta=`: o id de uma pasta ou "sem" para os documentos sem pasta. */
export const NO_FOLDER = "sem";
export type FolderFilter = string; // uuid | "sem"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isFolderFilter = (v: unknown): v is FolderFilter =>
  typeof v === "string" && (v === NO_FOLDER || UUID.test(v));

export const FOLDER_NAME_MAX = 60;
export function cleanFolderName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ").slice(0, FOLDER_NAME_MAX);
  return name ? name : null;
}

function fail(error: { message: string; code?: string } | null): void {
  if (!error) return;
  // 23505: já existe uma pasta com esse nome neste consultório.
  if (error.code === "23505") throw new Error("Já existe uma pasta com esse nome.");
  throw new Error(error.message);
}

const countDocs = async (clinicId: string, folderId: string | null): Promise<number> => {
  let q = untypedDb
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("clinic_id", clinicId);
  q = folderId ? q.eq("folder_id", folderId) : q.is("folder_id", null);
  const { error, count } = await q;
  fail(error);
  return count ?? 0;
};

export const foldersQuery = (clinicId: string) =>
  queryOptions({
    queryKey: ["folders", clinicId],
    queryFn: async (): Promise<{ folders: FolderWithCount[]; withoutFolder: number }> => {
      const { data, error } = await untypedDb
        .from("folders")
        .select("id, clinic_id, name, color, created_at")
        .eq("clinic_id", clinicId)
        .order("name")
        .limit(200);
      fail(error);
      const rows = (data ?? []) as Folder[];
      // Contagens leves (só o número, sem trazer documentos).
      const [withoutFolder, ...totals] = await Promise.all([
        countDocs(clinicId, null),
        ...rows.map((f) => countDocs(clinicId, f.id)),
      ]);
      return {
        folders: rows.map((f, i) => ({ ...f, total: totals[i] ?? 0 })),
        withoutFolder: withoutFolder ?? 0,
      };
    },
  });

export async function createFolder(clinicId: string, rawName: string): Promise<Folder> {
  const name = cleanFolderName(rawName);
  if (!name) throw new Error("Dê um nome à pasta.");
  const { data, error } = await untypedDb
    .from("folders")
    .insert({ clinic_id: clinicId, name })
    .select("id, clinic_id, name, color, created_at")
    .single();
  fail(error);
  return data as Folder;
}

export async function renameFolder(folderId: string, rawName: string): Promise<void> {
  const name = cleanFolderName(rawName);
  if (!name) throw new Error("Dê um nome à pasta.");
  const { error } = await untypedDb.from("folders").update({ name }).eq("id", folderId);
  fail(error);
}

/** Os documentos da pasta não são apagados: voltam para "Sem pasta" (ON DELETE SET NULL). */
export async function deleteFolder(folderId: string): Promise<void> {
  const { error } = await untypedDb.from("folders").delete().eq("id", folderId);
  fail(error);
}

/** Documentos não aceitam UPDATE; a pasta muda por uma função do banco que confere o consultório. */
export async function moveDocumentToFolder(documentId: string, folderId: string | null): Promise<void> {
  const { error } = await untypedDb.rpc("move_document_to_folder", {
    p_document_id: documentId,
    p_folder_id: folderId,
  });
  fail(error);
}
