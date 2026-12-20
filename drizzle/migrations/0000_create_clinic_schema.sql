
CREATE TABLE public.clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_name text NOT NULL DEFAULT '' CHECK (char_length(doctor_name) <= 150),
  crm text NOT NULL DEFAULT '' CHECK (char_length(crm) <= 30),
  crm_uf text NOT NULL DEFAULT '' CHECK (char_length(crm_uf) <= 2),
  rqe text NOT NULL DEFAULT '' CHECK (char_length(rqe) <= 30),
  specialty text NOT NULL DEFAULT 'Neuropediatria' CHECK (char_length(specialty) <= 120),
  clinic_name text NOT NULL DEFAULT '' CHECK (char_length(clinic_name) <= 150),
  address text NOT NULL DEFAULT '' CHECK (char_length(address) <= 250),
  city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 100),
  uf text NOT NULL DEFAULT '' CHECK (char_length(uf) <= 2),
  cep text NOT NULL DEFAULT '' CHECK (char_length(cep) <= 12),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 60),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 150),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.clinic_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'secretaria' CHECK (role IN ('medica', 'secretaria')),
  email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX clinic_members_clinic_id_idx ON public.clinic_members (clinic_id);

CREATE TABLE public.clinic_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255 AND email = lower(email)),
  role text NOT NULL DEFAULT 'secretaria' CHECK (role IN ('medica', 'secretaria')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (clinic_id, email)
);
CREATE INDEX clinic_invites_email_idx ON public.clinic_invites (email);

CREATE TABLE public.patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 150),
  birth_date date,
  sex text NOT NULL DEFAULT '' CHECK (sex IN ('', 'F', 'M')),
  cpf text NOT NULL DEFAULT '' CHECK (char_length(cpf) <= 20),
  guardian_name text NOT NULL DEFAULT '' CHECK (char_length(guardian_name) <= 150),
  guardian_document text NOT NULL DEFAULT '' CHECK (char_length(guardian_document) <= 30),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 60),
  address text NOT NULL DEFAULT '' CHECK (char_length(address) <= 250),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX patients_clinic_name_idx ON public.patients (clinic_id, name, id);

CREATE TABLE public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('receita', 'atestado', 'declaracao', 'encaminhamento', 'exames', 'relatorio')),
  summary text NOT NULL DEFAULT '' CHECK (char_length(summary) <= 300),
  content jsonb NOT NULL,
  issued_on date NOT NULL DEFAULT current_date,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX documents_clinic_created_idx ON public.documents (clinic_id, created_at DESC, id);
CREATE INDEX documents_patient_created_idx ON public.documents (patient_id, created_at DESC);

CREATE TABLE public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('receita', 'atestado', 'declaracao', 'encaminhamento', 'exames', 'relatorio')),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX templates_clinic_kind_idx ON public.templates (clinic_id, kind, name);

CREATE TABLE public.saved_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('medicamento', 'posologia')),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 300),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX saved_items_clinic_kind_idx ON public.saved_items (clinic_id, kind, label);

GRANT SELECT, UPDATE ON public.clinics TO authenticated;
GRANT SELECT, DELETE ON public.clinic_members TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.clinic_invites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.patients, public.documents, public.templates, public.saved_items TO authenticated;
GRANT ALL ON public.clinics, public.clinic_members, public.clinic_invites, public.patients, public.documents, public.templates, public.saved_items TO service_role;

ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.user_clinic_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT clinic_id FROM public.clinic_members WHERE user_id = auth.uid()
$$;
CREATE FUNCTION public.user_owned_clinic_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT clinic_id FROM public.clinic_members WHERE user_id = auth.uid() AND role = 'medica'
$$;

-- Garante que quem entrou tem um consultório: entra por convite ou cria um novo.
CREATE FUNCTION public.ensure_clinic() RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text;
  v_clinic uuid;
  v_invite public.clinic_invites%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext(v_uid::text));
  SELECT clinic_id INTO v_clinic FROM public.clinic_members WHERE user_id = v_uid;
  IF v_clinic IS NOT NULL THEN RETURN v_clinic; END IF;

  SELECT lower(email) INTO v_email FROM auth.users WHERE id = v_uid AND email_confirmed_at IS NOT NULL;
  IF v_email IS NOT NULL THEN
    SELECT * INTO v_invite FROM public.clinic_invites WHERE email = v_email ORDER BY created_at DESC LIMIT 1;
  END IF;

  IF v_invite.id IS NOT NULL THEN
    INSERT INTO public.clinic_members (clinic_id, user_id, role, email)
      VALUES (v_invite.clinic_id, v_uid, v_invite.role, v_email);
    DELETE FROM public.clinic_invites WHERE id = v_invite.id;
    RETURN v_invite.clinic_id;
  END IF;

  INSERT INTO public.clinics DEFAULT VALUES RETURNING id INTO v_clinic;
  INSERT INTO public.clinic_members (clinic_id, user_id, role, email)
    VALUES (v_clinic, v_uid, 'medica', coalesce(v_email, ''));
  RETURN v_clinic;
END $$;

-- Convites pendentes para quem já tem um consultório próprio.
CREATE FUNCTION public.pending_invites() RETURNS TABLE (invite_id uuid, doctor_name text, clinic_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id, c.doctor_name, c.clinic_name
  FROM public.clinic_invites i
  JOIN public.clinics c ON c.id = i.clinic_id
  WHERE i.email = (SELECT lower(u.email) FROM auth.users u WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL)
    AND i.clinic_id NOT IN (SELECT clinic_id FROM public.clinic_members WHERE user_id = auth.uid())
$$;

-- Aceita um convite: muda a pessoa para o consultório que convidou.
CREATE FUNCTION public.accept_invite(p_invite_id uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text;
  v_old uuid;
  v_invite public.clinic_invites%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT lower(email) INTO v_email FROM auth.users WHERE id = v_uid AND email_confirmed_at IS NOT NULL;
  SELECT * INTO v_invite FROM public.clinic_invites WHERE id = p_invite_id AND email = v_email;
  IF v_invite.id IS NULL THEN RAISE EXCEPTION 'invite not found'; END IF;

  SELECT clinic_id INTO v_old FROM public.clinic_members WHERE user_id = v_uid;
  DELETE FROM public.clinic_members WHERE user_id = v_uid;
  INSERT INTO public.clinic_members (clinic_id, user_id, role, email)
    VALUES (v_invite.clinic_id, v_uid, v_invite.role, v_email);
  DELETE FROM public.clinic_invites WHERE id = v_invite.id;
  -- Remove o consultório antigo somente se ficou sem ninguém e sem pacientes.
  IF v_old IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.clinic_members WHERE clinic_id = v_old)
     AND NOT EXISTS (SELECT 1 FROM public.patients WHERE clinic_id = v_old) THEN
    DELETE FROM public.clinics WHERE id = v_old;
  END IF;
  RETURN v_invite.clinic_id;
END $$;

REVOKE EXECUTE ON FUNCTION public.user_clinic_ids(), public.user_owned_clinic_ids(), public.ensure_clinic(), public.pending_invites(), public.accept_invite(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.user_clinic_ids(), public.user_owned_clinic_ids(), public.ensure_clinic(), public.pending_invites(), public.accept_invite(uuid) TO authenticated, service_role;

CREATE POLICY "Members read their clinic" ON public.clinics FOR SELECT TO authenticated
  USING (id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Members update their clinic" ON public.clinics FOR UPDATE TO authenticated
  USING (id IN (SELECT public.user_clinic_ids())) WITH CHECK (id IN (SELECT public.user_clinic_ids()));

CREATE POLICY "Members read their team" ON public.clinic_members FOR SELECT TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Owner removes team members" ON public.clinic_members FOR DELETE TO authenticated
  USING (clinic_id IN (SELECT public.user_owned_clinic_ids()) AND user_id <> (SELECT auth.uid()));

CREATE POLICY "Owner reads invites" ON public.clinic_invites FOR SELECT TO authenticated
  USING (clinic_id IN (SELECT public.user_owned_clinic_ids()));
CREATE POLICY "Owner creates invites" ON public.clinic_invites FOR INSERT TO authenticated
  WITH CHECK (clinic_id IN (SELECT public.user_owned_clinic_ids()));
CREATE POLICY "Owner deletes invites" ON public.clinic_invites FOR DELETE TO authenticated
  USING (clinic_id IN (SELECT public.user_owned_clinic_ids()));

CREATE POLICY "Members manage patients" ON public.patients FOR ALL TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids())) WITH CHECK (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Members manage documents" ON public.documents FOR ALL TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids()))
  WITH CHECK (clinic_id IN (SELECT public.user_clinic_ids())
    AND patient_id IN (SELECT p.id FROM public.patients p WHERE p.clinic_id = documents.clinic_id));
CREATE POLICY "Members manage templates" ON public.templates FOR ALL TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids())) WITH CHECK (clinic_id IN (SELECT public.user_clinic_ids()));
CREATE POLICY "Members manage saved items" ON public.saved_items FOR ALL TO authenticated
  USING (clinic_id IN (SELECT public.user_clinic_ids())) WITH CHECK (clinic_id IN (SELECT public.user_clinic_ids()));
