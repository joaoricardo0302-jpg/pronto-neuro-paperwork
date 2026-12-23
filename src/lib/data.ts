import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables } from "@/integrations/supabase/types";
import type { DocContent, Kind } from "./documents";
import { NO_FOLDER, untypedDb, type FolderFilter } from "./folders";

export type Clinic = Tables<"clinics">;
export type Patient = Tables<"patients">;
export type Template = Tables<"templates">;
export type SavedItem = Tables<"saved_items">;
export type Member = Tables<"clinic_members">;
export type Invite = Tables<"clinic_invites">;
export type DocumentRow = Omit<Tables<"documents">, "content" | "kind"> & {
  content: DocContent;
  kind: Kind;
  folder_id?: string | null;
};
export interface DocumentListItem {
  id: string;
  kind: Kind;
  summary: string;
  issued_on: string;
  created_at: string;
  patient_id: string;
  patient_name: string;
  folder_id: string | null;
}

export const toJson = (value: unknown) => value as NonNullable<Json>;

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

const likePattern = (term: string) => `%${term.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export const clinicQuery = (clinicId: string) =>
  queryOptions({
    queryKey: ["clinic", clinicId],
    queryFn: async (): Promise<Clinic> => {
      const { data, error } = await supabase
        .from("clinics")
        .select("*")
        .eq("id", clinicId)
        .maybeSingle();
      fail(error);
      if (!data) throw notFound();
      return data;
    },
  });

export const patientsQuery = (clinicId: string, search: string, limit: number) =>
  queryOptions({
    queryKey: ["patients", clinicId, search, limit],
    queryFn: async (): Promise<{ rows: Patient[]; total: number }> => {
      let q = supabase.from("patients").select("*", { count: "exact" }).eq("clinic_id", clinicId);
      if (search.trim()) q = q.ilike("name", likePattern(search));
      const { data, error, count } = await q.order("name").order("id").limit(limit);
      fail(error);
      return { rows: data ?? [], total: count ?? 0 };
    },
  });

export const patientQuery = (id: string) =>
  queryOptions({
    queryKey: ["patient", id],
    queryFn: async (): Promise<Patient> => {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      fail(error);
      if (!data) throw notFound();
      return data;
    },
  });

interface DocListRow {
  id: string;
  kind: string;
  summary: string;
  issued_on: string;
  created_at: string;
  patient_id: string;
  folder_id?: string | null;
  patients: { name: string } | null;
}
const DOC_LIST_COLUMNS =
  "id, kind, summary, issued_on, created_at, patient_id, folder_id, patients!inner(name)";
const toListItem = (r: DocListRow): DocumentListItem => ({
  id: r.id,
  kind: r.kind as Kind,
  summary: r.summary,
  issued_on: r.issued_on,
  created_at: r.created_at,
  patient_id: r.patient_id,
  patient_name: r.patients?.name ?? "",
  folder_id: r.folder_id ?? null,
});

export const documentsQuery = (
  clinicId: string,
  filters: { kind: Kind | ""; search: string; limit: number; folder?: FolderFilter | undefined },
) =>
  queryOptions({
    queryKey: ["documents", clinicId, filters],
    queryFn: async (): Promise<{ rows: DocumentListItem[]; total: number }> => {
      // Cliente sem tipos: `folder_id` ainda não está nos tipos gerados (ver folders.ts).
      let q = untypedDb
        .from("documents")
        .select(DOC_LIST_COLUMNS, { count: "exact" })
        .eq("clinic_id", clinicId);
      if (filters.kind) q = q.eq("kind", filters.kind);
      if (filters.folder === NO_FOLDER) q = q.is("folder_id", null);
      else if (filters.folder) q = q.eq("folder_id", filters.folder);
      if (filters.search.trim()) q = q.ilike("patients.name", likePattern(filters.search));
      const { data, error, count } = await q
        .order("created_at", { ascending: false })
        .order("id")
        .limit(filters.limit);
      fail(error);
      return { rows: ((data ?? []) as unknown as DocListRow[]).map(toListItem), total: count ?? 0 };
    },
  });

export const patientDocumentsQuery = (patientId: string) =>
  queryOptions({
    queryKey: ["documents", "patient", patientId],
    queryFn: async (): Promise<DocumentListItem[]> => {
      const { data, error } = await untypedDb
        .from("documents")
        .select(DOC_LIST_COLUMNS)
        .eq("patient_id", patientId)
        .order("created_at", { ascending: false })
        .limit(200);
      fail(error);
      return ((data ?? []) as unknown as DocListRow[]).map(toListItem);
    },
  });

export const documentQuery = (id: string) =>
  queryOptions({
    queryKey: ["document", id],
    queryFn: async (): Promise<DocumentRow> => {
      const { data, error } = await supabase
        .from("documents")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      fail(error);
      if (!data) throw notFound();
      return data as unknown as DocumentRow;
    },
  });

export const templatesQuery = (clinicId: string) =>
  queryOptions({
    queryKey: ["templates", clinicId],
    queryFn: async (): Promise<Template[]> => {
      const { data, error } = await supabase
        .from("templates")
        .select("*")
        .eq("clinic_id", clinicId)
        .order("name")
        .limit(500);
      fail(error);
      return data ?? [];
    },
  });

export const savedItemsQuery = (clinicId: string) =>
  queryOptions({
    queryKey: ["saved_items", clinicId],
    queryFn: async (): Promise<SavedItem[]> => {
      const { data, error } = await supabase
        .from("saved_items")
        .select("*")
        .eq("clinic_id", clinicId)
        .order("label")
        .limit(1000);
      fail(error);
      return data ?? [];
    },
  });

export const teamQuery = (clinicId: string) =>
  queryOptions({
    queryKey: ["team", clinicId],
    queryFn: async (): Promise<{ members: Member[]; invites: Invite[] }> => {
      const [m, i] = await Promise.all([
        supabase.from("clinic_members").select("*").eq("clinic_id", clinicId).order("created_at"),
        supabase.from("clinic_invites").select("*").eq("clinic_id", clinicId).order("created_at"),
      ]);
      fail(m.error);
      fail(i.error);
      return { members: m.data ?? [], invites: i.data ?? [] };
    },
  });

// Papel de quem entrou. Serve só para mostrar ou esconder botões: quem decide de verdade é o banco.
export const myRoleQuery = (clinicId: string, userId: string) =>
  queryOptions({
    queryKey: ["my_role", clinicId, userId],
    queryFn: async (): Promise<string> => {
      const { data, error } = await supabase
        .from("clinic_members")
        .select("role")
        .eq("clinic_id", clinicId)
        .eq("user_id", userId)
        .maybeSingle();
      fail(error);
      return data?.role ?? "secretaria";
    },
    staleTime: 60_000,
  });

export interface AuditEntry {
  id: string;
  user_id: string | null;
  action: string;
  table_name: string;
  created_at: string;
}
export const auditQuery = (clinicId: string) =>
  queryOptions({
    queryKey: ["audit_log", clinicId],
    queryFn: async (): Promise<AuditEntry[]> => {
      const { data, error } = await supabase
        .from("audit_log")
        .select("id, user_id, action, table_name, created_at")
        .eq("clinic_id", clinicId)
        .order("created_at", { ascending: false })
        .order("id")
        .limit(50);
      fail(error);
      return data ?? [];
    },
  });

export const pendingInvitesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["pending_invites", userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("pending_invites");
      fail(error);
      return data ?? [];
    },
    staleTime: 60_000,
  });

export async function saveDocument(input: {
  clinicId: string;
  patientId: string;
  kind: Kind;
  summary: string;
  content: DocContent;
  folderId?: string | null;
}): Promise<string> {
  const { data, error } = await untypedDb
    .from("documents")
    .insert({
      clinic_id: input.clinicId,
      patient_id: input.patientId,
      kind: input.kind,
      summary: input.summary,
      content: toJson(input.content),
      issued_on: input.content.date,
      ...(input.folderId ? { folder_id: input.folderId } : {}),
    })
    .select("id")
    .single();
  fail(error);
  if (!data) throw new Error("Não foi possível salvar.");
  return (data as { id: string }).id;
}
