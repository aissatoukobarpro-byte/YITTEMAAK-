import { withSupabase } from "npm:@supabase/server@1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default {
  fetch: withSupabase(
    { auth: "secret:report_notification" },
    async (request, { supabaseAdmin }) => {
      let payload: unknown;

      try {
        payload = await request.json();
      } catch {
        return Response.json({ error: "Requête JSON invalide." }, { status: 400 });
      }

      const reportId = isRecord(payload) ? payload.report_id : undefined;
      if (
        typeof reportId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          reportId,
        )
      ) {
        return Response.json({ error: "Identifiant de compte-rendu invalide." }, { status: 400 });
      }

      const { data: report, error: reportError } = await supabaseAdmin
        .from("reports")
        .select("aidant_id, status")
        .eq("id", reportId)
        .maybeSingle();

      if (reportError) {
        console.error("Could not load report for notification:", reportError.code);
        return Response.json({ error: "Impossible de charger le compte-rendu." }, { status: 500 });
      }
      if (!report) {
        return Response.json({ error: "Compte-rendu introuvable." }, { status: 404 });
      }
      if (report.status !== "official" || !report.aidant_id) {
        return Response.json({ error: "Compte-rendu non disponible." }, { status: 409 });
      }

      const { data: aidant, error: aidantError } = await supabaseAdmin
        .from("profiles")
        .select("email")
        .eq("id", report.aidant_id)
        .maybeSingle();

      if (aidantError) {
        console.error("Could not load report recipient:", aidantError.code);
        return Response.json({ error: "Impossible de charger le destinataire." }, { status: 500 });
      }
      if (!aidant?.email) {
        return Response.json({ error: "Adresse e-mail du destinataire introuvable." }, { status: 422 });
      }

      const apiKey = Deno.env.get("BREVO_API_KEY");
      const senderEmail = Deno.env.get("BREVO_SENDER_EMAIL");
      const senderName = Deno.env.get("BREVO_SENDER_NAME");
      if (!apiKey || !senderEmail || !senderName) {
        console.error("Brevo email secrets are not fully configured.");
        return Response.json({ error: "Service e-mail non configuré." }, { status: 500 });
      }

      let brevoResponse: Response;
      try {
        brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "api-key": apiKey,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            sender: { email: senderEmail, name: senderName },
            to: [{ email: aidant.email }],
            subject: "Votre compte-rendu Yittemaak est disponible",
            textContent:
              "Un nouveau compte-rendu est disponible dans votre espace Yittemaak. Connectez-vous pour le consulter. Pour votre sécurité, aucun détail médical n’est envoyé par e-mail.",
            htmlContent:
              "<p>Un nouveau compte-rendu est disponible dans votre espace Yittemaak.</p><p>Connectez-vous pour le consulter. Pour votre sécurité, aucun détail médical n’est envoyé par e-mail.</p>",
          }),
        });
      } catch {
        console.error("Brevo email request could not be completed.");
        return Response.json({ error: "Envoi de l’e-mail impossible." }, { status: 502 });
      }

      if (!brevoResponse.ok) {
        console.error("Brevo rejected the report notification:", brevoResponse.status);
        return Response.json({ error: "Le fournisseur e-mail a refusé l’envoi." }, { status: 502 });
      }

      return Response.json({ sent: true });
    },
  ),
};
