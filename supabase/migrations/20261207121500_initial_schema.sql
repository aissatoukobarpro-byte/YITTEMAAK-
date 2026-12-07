-- Reconstructed from the reference schema report. This is intentionally partial:
-- the four triggers calling unavailable private-schema functions are not installed.
-- Table/function grants are restricted to avoid the reference default TRUNCATE/EXECUTE grants.
BEGIN;
SET LOCAL search_path = public, auth;

-- Explicitly approved removal of the unexpected starter table in the target project.
DROP TABLE public.yittemaakkdb;

-- Prevent broad default grants on future application objects created by postgres.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

CREATE TABLE public."aidant_requests" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "full_name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text,
  "message" text,
  "forfait" jsonb,
  "status" text DEFAULT 'nouvelle'::text NOT NULL,
  "created_user_id" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."appointments" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "senior_id" uuid NOT NULL,
  "doctor_id" uuid,
  "aidant_id" uuid,
  "scheduled_at" timestamp with time zone,
  "status" text DEFAULT 'a_venir'::text NOT NULL,
  "motif" text,
  "created_by" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "confirmed_at" timestamp with time zone
);

CREATE TABLE public."availabilities" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "doctor_id" uuid NOT NULL,
  "weekday" smallint,
  "start_time" time without time zone,
  "end_time" time without time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."caregiver_applications" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "full_name" text NOT NULL,
  "profession" text,
  "email" text NOT NULL,
  "phone" text,
  "message" text,
  "status" text DEFAULT 'nouvelle'::text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."consents" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "senior_id" uuid NOT NULL,
  "aidant_id" uuid NOT NULL,
  "attested" boolean DEFAULT true NOT NULL,
  "disclaimer_version" text NOT NULL,
  "attested_at" timestamp with time zone DEFAULT now() NOT NULL,
  "ip" text
);

CREATE TABLE public."consultations" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "appointment_id" uuid,
  "senior_id" uuid NOT NULL,
  "doctor_id" uuid,
  "date_soin" date,
  "professionnel_saisi" text,
  "senior_phone" text,
  "senior_name" text,
  "age" text,
  "address" text,
  "aidant_name" text,
  "antecedents" text,
  "plaintes" text,
  "evaluation_clinique" text,
  "mobilite" text[],
  "nutrition" text[],
  "cognition" text[],
  "psychologie" text,
  "vision_audition" text[],
  "diagnostiques" text,
  "analyse_paraclinique" text,
  "recommandations" text,
  "suivi_prochain_rdv" date,
  "niveau_alerte" text,
  "status" text DEFAULT 'draft'::text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."invites" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "email" text NOT NULL,
  "role" text NOT NULL,
  "full_name" text,
  "status" text DEFAULT 'sent'::text NOT NULL,
  "invited_by" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."movements" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "aidant_id" uuid NOT NULL,
  "senior_id" uuid,
  "amount" integer NOT NULL,
  "type" text NOT NULL,
  "note" text,
  "created_by" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."profiles" (
  "id" uuid NOT NULL,
  "email" text NOT NULL,
  "full_name" text,
  "role" text DEFAULT 'aidant'::text NOT NULL,
  "phone" text,
  "mfa_enabled" boolean DEFAULT false NOT NULL,
  "invited_by" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public."reports" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "consultation_id" uuid NOT NULL,
  "senior_id" uuid NOT NULL,
  "aidant_id" uuid,
  "content_sections" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "status" text DEFAULT 'official'::text NOT NULL,
  "validated_at" timestamp with time zone DEFAULT now(),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "seen_at" timestamp with time zone
);

CREATE TABLE public."seniors" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "full_name" text NOT NULL,
  "dob" date,
  "address" text,
  "phone" text,
  "aidant_id" uuid NOT NULL,
  "primary_doctor_id" uuid,
  "primary_doctor_name" text,
  "consent_status" text DEFAULT 'attente'::text NOT NULL,
  "notes_medicales" text,
  "created_by" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "email" text
);

CREATE TABLE public."testimonials" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "place" text,
  "photo" text,
  "quote" text NOT NULL,
  "sort_order" integer DEFAULT 0,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public."aidant_requests" ADD CONSTRAINT "aidant_requests_pkey" PRIMARY KEY (id);
ALTER TABLE public."appointments" ADD CONSTRAINT "appointments_pkey" PRIMARY KEY (id);
ALTER TABLE public."availabilities" ADD CONSTRAINT "availabilities_pkey" PRIMARY KEY (id);
ALTER TABLE public."caregiver_applications" ADD CONSTRAINT "caregiver_applications_pkey" PRIMARY KEY (id);
ALTER TABLE public."consents" ADD CONSTRAINT "consents_pkey" PRIMARY KEY (id);
ALTER TABLE public."consultations" ADD CONSTRAINT "consultations_pkey" PRIMARY KEY (id);
ALTER TABLE public."invites" ADD CONSTRAINT "invites_pkey" PRIMARY KEY (id);
ALTER TABLE public."movements" ADD CONSTRAINT "movements_pkey" PRIMARY KEY (id);
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_pkey" PRIMARY KEY (id);
ALTER TABLE public."reports" ADD CONSTRAINT "reports_pkey" PRIMARY KEY (id);
ALTER TABLE public."seniors" ADD CONSTRAINT "seniors_pkey" PRIMARY KEY (id);
ALTER TABLE public."testimonials" ADD CONSTRAINT "testimonials_pkey" PRIMARY KEY (id);
ALTER TABLE public."aidant_requests" ADD CONSTRAINT "aidant_requests_status_check" CHECK (status = ANY (ARRAY['nouvelle'::text, 'validee'::text, 'refusee'::text]));
ALTER TABLE public."appointments" ADD CONSTRAINT "appointments_status_check" CHECK (status = ANY (ARRAY['a_venir'::text, 'termine'::text, 'annule'::text]));
ALTER TABLE public."availabilities" ADD CONSTRAINT "availabilities_weekday_check" CHECK (weekday >= 0 AND weekday <= 6);
ALTER TABLE public."caregiver_applications" ADD CONSTRAINT "caregiver_applications_status_check" CHECK (status = ANY (ARRAY['nouvelle'::text, 'contactee'::text, 'acceptee'::text, 'refusee'::text]));
ALTER TABLE public."consultations" ADD CONSTRAINT "consultations_niveau_alerte_check" CHECK (niveau_alerte = ANY (ARRAY['vert'::text, 'orange'::text, 'rouge'::text]));
ALTER TABLE public."consultations" ADD CONSTRAINT "consultations_status_check" CHECK (status = ANY (ARRAY['draft'::text, 'valide'::text]));
ALTER TABLE public."invites" ADD CONSTRAINT "invites_role_check" CHECK (role = ANY (ARRAY['admin'::text, 'medecin'::text, 'aidant'::text]));
ALTER TABLE public."invites" ADD CONSTRAINT "invites_status_check" CHECK (status = ANY (ARRAY['sent'::text, 'accepted'::text, 'revoked'::text]));
ALTER TABLE public."movements" ADD CONSTRAINT "movements_type_check" CHECK (type = ANY (ARRAY['Ajout'::text, 'Retrait'::text, 'Consultation'::text]));
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_role_check" CHECK (role = ANY (ARRAY['admin'::text, 'medecin'::text, 'aidant'::text]));
ALTER TABLE public."reports" ADD CONSTRAINT "reports_status_check" CHECK (status = ANY (ARRAY['draft'::text, 'official'::text]));
ALTER TABLE public."seniors" ADD CONSTRAINT "seniors_consent_status_check" CHECK (consent_status = ANY (ARRAY['attente'::text, 'obtenu'::text]));
ALTER TABLE public."aidant_requests" ADD CONSTRAINT "aidant_requests_created_user_id_fkey" FOREIGN KEY (created_user_id) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."appointments" ADD CONSTRAINT "appointments_aidant_id_fkey" FOREIGN KEY (aidant_id) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."appointments" ADD CONSTRAINT "appointments_created_by_fkey" FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."appointments" ADD CONSTRAINT "appointments_doctor_id_fkey" FOREIGN KEY (doctor_id) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."appointments" ADD CONSTRAINT "appointments_senior_id_fkey" FOREIGN KEY (senior_id) REFERENCES seniors(id) ON DELETE CASCADE;
ALTER TABLE public."availabilities" ADD CONSTRAINT "availabilities_doctor_id_fkey" FOREIGN KEY (doctor_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."consents" ADD CONSTRAINT "consents_aidant_id_fkey" FOREIGN KEY (aidant_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."consents" ADD CONSTRAINT "consents_senior_id_fkey" FOREIGN KEY (senior_id) REFERENCES seniors(id) ON DELETE CASCADE;
ALTER TABLE public."consultations" ADD CONSTRAINT "consultations_appointment_id_fkey" FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL;
ALTER TABLE public."consultations" ADD CONSTRAINT "consultations_doctor_id_fkey" FOREIGN KEY (doctor_id) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."consultations" ADD CONSTRAINT "consultations_senior_id_fkey" FOREIGN KEY (senior_id) REFERENCES seniors(id) ON DELETE CASCADE;
ALTER TABLE public."invites" ADD CONSTRAINT "invites_invited_by_fkey" FOREIGN KEY (invited_by) REFERENCES profiles(id);
ALTER TABLE public."movements" ADD CONSTRAINT "movements_aidant_id_fkey" FOREIGN KEY (aidant_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."movements" ADD CONSTRAINT "movements_created_by_fkey" FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."movements" ADD CONSTRAINT "movements_senior_id_fkey" FOREIGN KEY (senior_id) REFERENCES seniors(id) ON DELETE SET NULL;
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_invited_by_fkey" FOREIGN KEY (invited_by) REFERENCES profiles(id);
ALTER TABLE public."reports" ADD CONSTRAINT "reports_aidant_id_fkey" FOREIGN KEY (aidant_id) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."reports" ADD CONSTRAINT "reports_consultation_id_fkey" FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE;
ALTER TABLE public."reports" ADD CONSTRAINT "reports_senior_id_fkey" FOREIGN KEY (senior_id) REFERENCES seniors(id) ON DELETE CASCADE;
ALTER TABLE public."seniors" ADD CONSTRAINT "seniors_aidant_id_fkey" FOREIGN KEY (aidant_id) REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE public."seniors" ADD CONSTRAINT "seniors_created_by_fkey" FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;
ALTER TABLE public."seniors" ADD CONSTRAINT "seniors_primary_doctor_id_fkey" FOREIGN KEY (primary_doctor_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE public."aidant_requests" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."appointments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."availabilities" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."caregiver_applications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."consents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."consultations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."invites" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."movements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."reports" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."seniors" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."testimonials" ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.admin_create_user(p_email text, p_full_name text, p_role text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
declare
  v_id uuid := gen_random_uuid();
  v_caller uuid := auth.uid();
  v_email text := lower(trim(p_email));
begin
  if v_caller is not null and not public.is_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  if p_role not in ('admin', 'medecin', 'aidant') then
    raise exception 'Rôle invalide';
  end if;
  if v_email is null or v_email = '' then
    raise exception 'E-mail requis';
  end if;
  if exists (select 1 from auth.users where email = v_email) then
    raise exception 'Un compte existe déjà avec cet e-mail';
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    v_email, null,
    now(), now(), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', p_full_name, 'email_verified', true),
    '', '', '', ''
  );

  insert into auth.identities (
    provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_id::text, v_id,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now()
  );

  -- on_auth_user_created already inserted the profile; set the intended role.
  update public.profiles
    set role = p_role, full_name = coalesce(p_full_name, full_name), invited_by = v_caller
    where id = v_id;

  return v_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.admin_delete_user(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
declare
  v_caller uuid := auth.uid();
begin
  if v_caller is not null and not public.is_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  if v_caller is not null and v_caller = p_user_id then
    raise exception 'Vous ne pouvez pas vous supprimer.';
  end if;
  delete from auth.users where id = p_user_id; -- cascades to profiles + identities
end;
$function$;

CREATE OR REPLACE FUNCTION public.admin_update_user(p_user_id uuid, p_full_name text, p_email text, p_phone text, p_role text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
declare
  v_caller uuid := auth.uid();
  v_email text := lower(trim(p_email));
begin
  if v_caller is not null and not public.is_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  if p_role not in ('admin', 'medecin', 'aidant') then
    raise exception 'Rôle invalide';
  end if;
  if v_email is null or v_email = '' then
    raise exception 'E-mail requis';
  end if;
  if exists (select 1 from auth.users where email = v_email and id <> p_user_id) then
    raise exception 'Un autre compte utilise déjà cet e-mail';
  end if;

  update auth.users
     set email = v_email,
         raw_user_meta_data =
           coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('full_name', p_full_name),
         updated_at = now()
   where id = p_user_id;

  update auth.identities
     set identity_data = coalesce(identity_data, '{}'::jsonb)
                         || jsonb_build_object('email', v_email),
         updated_at = now()
   where user_id = p_user_id and provider = 'email';

  update public.profiles
     set full_name = p_full_name,
         email = v_email,
         phone = nullif(trim(p_phone), ''),
         role = p_role
   where id = p_user_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.current_app_role()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select role from public.profiles where id = auth.uid();
$function$;

CREATE OR REPLACE FUNCTION public.doctor_busy_slots(p_doctor_id uuid, p_from timestamp with time zone, p_to timestamp with time zone)
 RETURNS SETOF timestamp with time zone
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select scheduled_at
  from public.appointments
  where doctor_id = p_doctor_id
    and status <> 'annule'
    and scheduled_at is not null
    and scheduled_at >= p_from
    and scheduled_at <  p_to
$function$;

CREATE OR REPLACE FUNCTION public.guard_profile_role()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Seul un administrateur peut modifier le rôle';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_role text := 'aidant';
begin
  if not exists (select 1 from public.profiles where role = 'admin') then
    v_role := 'admin';
  end if;
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    v_role
  )
  on conflict (id) do nothing;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$function$;

CREATE OR REPLACE FUNCTION public.mark_report_seen(p_report_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update public.reports
     set seen_at = now()
   where id = p_report_id
     and aidant_id = auth.uid()
     and seen_at is null;
end;
$function$;

CREATE OR REPLACE FUNCTION public.set_consent_ip()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare
  fwd text;
begin
  fwd := current_setting('request.headers', true)::json ->> 'x-forwarded-for';
  new.ip := nullif(btrim(split_part(coalesce(fwd, ''), ',', 1)), '');
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.validate_consultation(p_consultation_id uuid, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_c public.consultations;
  v_s public.seniors;
  v_report_id uuid;
begin
  select * into v_c from public.consultations where id = p_consultation_id;
  if not found then raise exception 'Consultation introuvable'; end if;

  select * into v_s from public.seniors where id = v_c.senior_id;

  if not (v_s.primary_doctor_id = auth.uid() or public.is_admin()) then
    raise exception 'Non autorisé à valider cette consultation';
  end if;
  if v_c.status = 'valide' then
    raise exception 'Consultation déjà validée';
  end if;

  update public.consultations set status = 'valide' where id = p_consultation_id;

  if v_c.appointment_id is not null then
    update public.appointments set status = 'termine' where id = v_c.appointment_id;
  end if;

  insert into public.movements (aidant_id, senior_id, amount, type, note, created_by)
  values (v_s.aidant_id, v_s.id, -1, 'Consultation',
          coalesce(p_note, 'Visite validée le ' || to_char(now(), 'DD/MM/YYYY')), auth.uid());

  insert into public.reports (consultation_id, senior_id, aidant_id, content_sections, status, validated_at)
  values (
    p_consultation_id, v_s.id, v_s.aidant_id,
    jsonb_build_object(
      'diagnostic',           v_c.diagnostiques,
      'observations',         v_c.evaluation_clinique,
      'plaintes',             v_c.plaintes,
      'recommandations',      v_c.recommandations,
      'analyse_paraclinique', v_c.analyse_paraclinique,
      'niveau_alerte',        v_c.niveau_alerte,
      'suivi_prochain_rdv',   v_c.suivi_prochain_rdv
    ),
    'official', now()
  )
  returning id into v_report_id;

  return v_report_id;
end;
$function$;

REVOKE ALL ON FUNCTION public."admin_create_user"(text, text, text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."admin_delete_user"(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."admin_update_user"(uuid, text, text, text, text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."current_app_role"() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."doctor_busy_slots"(uuid, timestamp with time zone, timestamp with time zone) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."guard_profile_role"() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."handle_new_user"() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."is_admin"() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."mark_report_seen"(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."set_consent_ip"() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public."validate_consultation"(uuid, text) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public."admin_create_user"(text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."admin_delete_user"(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."admin_update_user"(uuid, text, text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."current_app_role"() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."doctor_busy_slots"(uuid, timestamp with time zone, timestamp with time zone) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."is_admin"() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."mark_report_seen"(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public."validate_consultation"(uuid, text) TO authenticated, service_role;

CREATE POLICY "areq_admin_delete" ON public."aidant_requests" AS PERMISSIVE FOR DELETE TO "authenticated" USING (is_admin());
CREATE POLICY "areq_admin_select" ON public."aidant_requests" AS PERMISSIVE FOR SELECT TO "authenticated" USING (is_admin());
CREATE POLICY "areq_admin_update" ON public."aidant_requests" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "areq_insert" ON public."aidant_requests" AS PERMISSIVE FOR INSERT TO "anon", "authenticated" WITH CHECK (true);
CREATE POLICY "appt_admin" ON public."appointments" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "appt_aidant" ON public."appointments" AS PERMISSIVE FOR ALL TO "authenticated" USING ((aidant_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((aidant_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "appt_doctor" ON public."appointments" AS PERMISSIVE FOR ALL TO "authenticated" USING ((doctor_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((doctor_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "avail_admin" ON public."availabilities" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "avail_doctor" ON public."availabilities" AS PERMISSIVE FOR ALL TO "authenticated" USING ((doctor_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((doctor_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "avail_read" ON public."availabilities" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);
CREATE POLICY "capp_admin_delete" ON public."caregiver_applications" AS PERMISSIVE FOR DELETE TO "authenticated" USING (is_admin());
CREATE POLICY "capp_admin_select" ON public."caregiver_applications" AS PERMISSIVE FOR SELECT TO "authenticated" USING (is_admin());
CREATE POLICY "capp_admin_update" ON public."caregiver_applications" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "capp_insert" ON public."caregiver_applications" AS PERMISSIVE FOR INSERT TO "anon", "authenticated" WITH CHECK (true);
CREATE POLICY "consents_admin" ON public."consents" AS PERMISSIVE FOR SELECT TO "authenticated" USING (is_admin());
CREATE POLICY "consents_aidant" ON public."consents" AS PERMISSIVE FOR ALL TO "authenticated" USING ((aidant_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((aidant_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "consents_doctor" ON public."consents" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM seniors s
  WHERE ((s.id = consents.senior_id) AND (s.primary_doctor_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY "consultations_admin_all" ON public."consultations" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "consultations_aidant_select" ON public."consultations" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM seniors s
  WHERE ((s.id = consultations.senior_id) AND (s.aidant_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY "consultations_doctor" ON public."consultations" AS PERMISSIVE FOR ALL TO "authenticated" USING ((doctor_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((doctor_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "invites_admin" ON public."invites" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "movements_admin_all" ON public."movements" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "movements_aidant_select" ON public."movements" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((aidant_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "profiles_admin_all" ON public."profiles" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "profiles_select" ON public."profiles" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((id = ( SELECT auth.uid() AS uid)) OR is_admin()));
CREATE POLICY "profiles_update_own" ON public."profiles" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((id = ( SELECT auth.uid() AS uid))) WITH CHECK ((id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "reports_admin" ON public."reports" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "reports_aidant" ON public."reports" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((aidant_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "seniors_admin_all" ON public."seniors" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "seniors_aidant" ON public."seniors" AS PERMISSIVE FOR ALL TO "authenticated" USING ((aidant_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((aidant_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "seniors_doctor_select" ON public."seniors" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((primary_doctor_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "seniors_doctor_update" ON public."seniors" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((primary_doctor_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((primary_doctor_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "testimonials_admin_write" ON public."testimonials" AS PERMISSIVE FOR ALL TO "authenticated" USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "testimonials_public_read" ON public."testimonials" AS PERMISSIVE FOR SELECT TO "anon", "authenticated" USING (true);

CREATE VIEW public."aidant_balances" WITH (security_invoker = true) AS
SELECT aidant_id,
    COALESCE(sum(amount), 0::bigint)::integer AS balance
   FROM movements
  GROUP BY aidant_id;

CREATE TRIGGER consents_set_ip BEFORE INSERT ON public."consents" FOR EACH ROW EXECUTE FUNCTION public."set_consent_ip"();
CREATE TRIGGER guard_profile_role BEFORE UPDATE ON public."profiles" FOR EACH ROW EXECUTE FUNCTION public."guard_profile_role"();

-- Reconstructed from the public.handle_new_user function and its documented trigger name.
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public."aidant_requests",
  public."appointments",
  public."availabilities",
  public."caregiver_applications",
  public."consents",
  public."consultations",
  public."invites",
  public."movements",
  public."profiles",
  public."reports",
  public."seniors",
  public."testimonials"
TO authenticated, service_role;
GRANT INSERT ON TABLE public."aidant_requests", public."caregiver_applications" TO anon;
GRANT SELECT ON TABLE public."testimonials" TO anon;
GRANT SELECT ON TABLE public."aidant_balances" TO authenticated, service_role;

COMMIT;
