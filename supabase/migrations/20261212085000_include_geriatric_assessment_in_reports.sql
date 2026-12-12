BEGIN;

CREATE OR REPLACE FUNCTION public.validate_consultation(
  p_consultation_id uuid,
  p_note text DEFAULT NULL::text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_c public.consultations;
  v_s public.seniors;
  v_report_id uuid;
BEGIN
  SELECT * INTO v_c
  FROM public.consultations
  WHERE id = p_consultation_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Consultation introuvable';
  END IF;

  SELECT * INTO v_s
  FROM public.seniors
  WHERE id = v_c.senior_id;

  IF NOT (v_s.primary_doctor_id = auth.uid() OR public.is_admin()) THEN
    RAISE EXCEPTION 'Non autorisé à valider cette consultation';
  END IF;

  IF v_c.status = 'valide' THEN
    RAISE EXCEPTION 'Consultation déjà validée';
  END IF;

  UPDATE public.consultations
  SET status = 'valide'
  WHERE id = p_consultation_id;

  IF v_c.appointment_id IS NOT NULL THEN
    UPDATE public.appointments
    SET status = 'termine'
    WHERE id = v_c.appointment_id;
  END IF;

  INSERT INTO public.movements (
    aidant_id,
    senior_id,
    amount,
    type,
    note,
    created_by
  )
  VALUES (
    v_s.aidant_id,
    v_s.id,
    -1,
    'Consultation',
    COALESCE(
      p_note,
      'Visite validée le ' || to_char(now(), 'DD/MM/YYYY')
    ),
    auth.uid()
  );

  INSERT INTO public.reports (
    consultation_id,
    senior_id,
    aidant_id,
    content_sections,
    status,
    validated_at
  )
  VALUES (
    p_consultation_id,
    v_s.id,
    v_s.aidant_id,
    jsonb_build_object(
      'diagnostic', v_c.diagnostiques,
      'observations', v_c.evaluation_clinique,
      'plaintes', v_c.plaintes,
      'evaluation_geriatrique', jsonb_strip_nulls(
        jsonb_build_object(
          'mobilite', v_c.mobilite,
          'nutrition', v_c.nutrition,
          'cognition', v_c.cognition,
          'vision_audition', v_c.vision_audition,
          'psychologie', v_c.psychologie
        )
      ),
      'recommandations', v_c.recommandations,
      'analyse_paraclinique', v_c.analyse_paraclinique,
      'niveau_alerte', v_c.niveau_alerte,
      'suivi_prochain_rdv', v_c.suivi_prochain_rdv
    ),
    'official',
    now()
  )
  RETURNING id INTO v_report_id;

  RETURN v_report_id;
END;
$function$;

COMMIT;
