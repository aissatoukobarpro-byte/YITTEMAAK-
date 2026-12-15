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

      const configuredSiteUrl = Deno.env.get("SITE_URL");
      if (!configuredSiteUrl) {
        console.error("Site URL is not configured for report email links.");
        return Response.json({ error: "URL du site non configurée." }, { status: 500 });
      }

      let siteUrl: URL;
      try {
        siteUrl = new URL(configuredSiteUrl);
      } catch {
        console.error("Site URL is invalid for report email links.");
        return Response.json({ error: "URL du site invalide." }, { status: 500 });
      }
      const isLocalSite =
        siteUrl.hostname === "localhost" || siteUrl.hostname === "127.0.0.1";
      if (siteUrl.protocol !== "https:" && !(isLocalSite && siteUrl.protocol === "http:")) {
        console.error("Site URL must use HTTPS for report email links.");
        return Response.json({ error: "L’URL du site doit utiliser HTTPS." }, { status: 500 });
      }

      const siteOrigin = siteUrl.origin;
      const loginUrl = new URL("/login", siteOrigin).toString();
      const logoUrl = new URL("/assets/yittemaak-logo.png", siteOrigin).toString();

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
            subject: "La consultation de votre proche a été effectuée",
            textContent:
              `Le médecin a consulté votre proche. Le compte-rendu est disponible dans votre espace famille Yittemaak. Connectez-vous ici pour le consulter : ${loginUrl}\n\nPour protéger la vie privée de votre proche, aucun détail médical n’est envoyé dans cet e-mail.`,
            htmlContent: `<!doctype html>
<html lang="fr">
  <body style="margin: 0; padding: 0; background-color: #f4f6fb; font-family: Arial, Helvetica, sans-serif; color: #0c1932;">
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">Le médecin a consulté votre proche. Votre compte-rendu est disponible dans votre espace famille Yittemaak.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f6fb" style="width: 100%; background-color: #f4f6fb;">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; border: 1px solid #e6eaf1; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
            <tr>
              <td bgcolor="#0c1932" style="padding: 28px 32px; background-color: #0c1932;">
                <a href="${loginUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 6px 10px; border-radius: 10px; background-color: #ffffff; line-height: 0; text-decoration: none;">
                  <img src="${logoUrl}" alt="Yittemaak — accéder à la page de connexion" width="130" style="display: block; width: 130px; max-width: 100%; height: auto; border: 0;" />
                </a>
                <p style="margin: 6px 0 0; color: #d7dfed; font-size: 14px; line-height: 20px;">Suivi médical à domicile</p>
              </td>
            </tr>
            <tr>
              <td height="4" bgcolor="#b49747" style="height: 4px; background-color: #b49747; font-size: 0; line-height: 0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding: 36px 32px 24px;">
                <p style="margin: 0 0 12px; color: #60718a; font-size: 15px; line-height: 22px;">Bonjour,</p>
                <h1 style="margin: 0 0 16px; color: #0c1932; font-size: 26px; line-height: 34px; font-weight: 700;">La consultation de votre proche a été effectuée</h1>
                <p style="margin: 0; color: #34445e; font-size: 16px; line-height: 26px;">Le médecin a réalisé la consultation. Son compte-rendu est disponible dans votre espace famille Yittemaak.</p>
                <p style="margin: 22px 0 0;">
                  <a href="${loginUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 12px 18px; border-radius: 8px; background-color: #1b63c6; color: #ffffff; font-size: 14px; line-height: 20px; font-weight: 700; text-decoration: none;">Accéder à mon espace famille</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding: 0 32px 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f6fb" style="width: 100%; border-left: 4px solid #1b63c6; background-color: #f4f6fb;">
                  <tr>
                    <td style="padding: 18px 20px;">
                      <p style="margin: 0 0 6px; color: #0c1932; font-size: 14px; line-height: 20px; font-weight: 700;">Votre confidentialité est importante</p>
                      <p style="margin: 0; color: #60718a; font-size: 14px; line-height: 22px;">Aucun détail médical n’est transmis dans cet e-mail. Consultez le compte-rendu dans votre espace sécurisé.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td bgcolor="#fafbfc" style="padding: 20px 32px; border-top: 1px solid #eef1f6; background-color: #fafbfc;">
                <p style="margin: 0; color: #74839b; font-size: 12px; line-height: 19px;">Vous recevez ce message car un compte-rendu est disponible dans votre espace Yittemaak.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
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
