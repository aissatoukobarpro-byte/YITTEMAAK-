BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
CREATE SCHEMA IF NOT EXISTS private AUTHORIZATION postgres;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON SCHEMA net FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE net.http_request_queue, net._http_response
  FROM PUBLIC, anon, authenticated, service_role;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM vault.decrypted_secrets
    WHERE name = 'yittemaak_report_notification_api_key'
      AND decrypted_secret <> ''
  ) THEN
    RAISE EXCEPTION
      'Configurez d’abord la clé API Supabase report_notification dans Vault.';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION private.notify_report_ready()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_api_key text;
BEGIN
  IF NEW.status <> 'official' OR NEW.aidant_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT decrypted_secret
    INTO v_api_key
    FROM vault.decrypted_secrets
   WHERE name = 'yittemaak_report_notification_api_key'
   ORDER BY created_at DESC
   LIMIT 1;

  IF v_api_key IS NULL OR v_api_key = '' THEN
    RAISE EXCEPTION 'La clé API de notification de compte-rendu est absente de Vault.';
  END IF;

  PERFORM net.http_post(
    url := 'https://efqywapivrlmpzphyrld.supabase.co/functions/v1/report-ready-email',
    body := pg_catalog.jsonb_build_object('report_id', NEW.id),
    headers := pg_catalog.jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', v_api_key
    ),
    timeout_milliseconds := 5000
  );

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION private.notify_report_ready()
  FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER notify_report_ready
AFTER INSERT ON public.reports
FOR EACH ROW
EXECUTE FUNCTION private.notify_report_ready();

COMMIT;
