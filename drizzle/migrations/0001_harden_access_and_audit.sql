-- 1. Dados do consultório: só a médica altera
DROP POLICY IF EXISTS "Members update their clinic" ON public.clinics;
CREATE POLICY "Owner updates clinic" ON public.clinics
  FOR UPDATE TO authenticated
  USING (id IN (SELECT public.user_owned_clinic_ids()))
  WITH CHECK (id IN (SELECT public.user_owned_clinic_ids()));

-- 2. Documentos: imutáveis depois de emitidos
DROP POLICY IF EXISTS "Members manage documents" ON public.documents;
CREATE POLICY "Members read documents" ON public.documents
  FOR SELECT TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Members issue documents" ON public.documents
  FOR INSERT TO authenticated
  WITH CHECK (
    clinic_id IN (SELECT public.user_clinic_ids())
    AND created_by = (SELECT auth.uid())
    AND patient_id IN (SELECT p.id FROM public.patients p WHERE p.clinic_id = documents.clinic_id)
  );
CREATE POLICY "Owner deletes documents" ON public.documents
  FOR DELETE TO authenticated
  USING (clinic_id IN (SELECT public.user_owned_clinic_ids()));
REVOKE UPDATE ON public.documents FROM authenticated, anon;

-- 3. Pacientes: excluir só pela médica, sem apagar documentos
DROP POLICY IF EXISTS "Members manage patients" ON public.patients;
CREATE POLICY "Members read patients" ON public.patients
  FOR SELECT TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Members create patients" ON public.patients
  FOR INSERT TO authenticated
  WITH CHECK (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Members update patients" ON public.patients
  FOR UPDATE TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids()))
  WITH CHECK (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Owner deletes patients" ON public.patients
  FOR DELETE TO authenticated
  USING (clinic_id IN (SELECT public.user_owned_clinic_ids()));

ALTER TABLE public.documents DROP CONSTRAINT documents_patient_id_fkey;
ALTER TABLE public.documents
  ADD CONSTRAINT documents_patient_id_fkey FOREIGN KEY (patient_id)
  REFERENCES public.patients(id) ON DELETE RESTRICT;

-- 4. Registro de auditoria (quem, o quê, quando; sem dados clínicos)
CREATE TABLE public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL,
  user_id uuid,
  action text NOT NULL,
  table_name text NOT NULL,
  record_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_clinic_created_idx ON public.audit_log (clinic_id, created_at DESC, id);
GRANT SELECT ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads audit log" ON public.audit_log
  FOR SELECT TO authenticated
  USING (clinic_id IN (SELECT public.user_owned_clinic_ids()));

CREATE FUNCTION public.log_audit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_log (clinic_id, user_id, action, table_name, record_id)
      VALUES (OLD.clinic_id, auth.uid(), 'delete', TG_TABLE_NAME, OLD.id);
  ELSE
    INSERT INTO public.audit_log (clinic_id, user_id, action, table_name, record_id)
      VALUES (NEW.clinic_id, auth.uid(), lower(TG_OP), TG_TABLE_NAME, NEW.id);
  END IF;
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.log_audit() FROM public, anon, authenticated;

CREATE TRIGGER patients_audit AFTER INSERT OR UPDATE OR DELETE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION public.log_audit();
CREATE TRIGGER documents_audit AFTER INSERT OR UPDATE OR DELETE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.log_audit();