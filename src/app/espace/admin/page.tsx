"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  ArrowUpRight,
  Bell,
  CalendarClock,
  Check,
  ClipboardCheck,
  HeartHandshake,
  Mail,
  Phone,
  Stethoscope,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FormEvent } from "react";

type AdminView =
  | "dashboard"
  | "users"
  | "doctors"
  | "seniors"
  | "credits"
  | "requests"
  | "applications";
type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: "admin" | "medecin" | "aidant";
  mfa_enabled: boolean;
  created_at: string;
};
type RequestRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  message: string | null;
  forfait: unknown;
  status: string;
  created_user_id: string | null;
  created_at: string;
};
type ApplicationRow = {
  id: string;
  full_name: string;
  profession: string | null;
  email: string;
  phone: string | null;
  message: string | null;
  status: string;
  created_at: string;
};
type AdminNotificationRow = Pick<
  ApplicationRow,
  "id" | "full_name" | "email" | "created_at"
>;
type SeniorRow = {
  id: string;
  full_name: string;
  consent_status: string;
  aidant_id: string;
  primary_doctor_id: string | null;
  primary_doctor_name: string | null;
  created_by_name: string | null;
  created_at: string;
};
type MovementRow = {
  id: string;
  aidant_id: string;
  amount: number;
  type: string;
  note: string | null;
  created_at: string;
};
type DoctorActivityRow = {
  id: string;
  email: string;
  full_name: string | null;
  patients: number;
  upcoming_appointments: number;
  completed_consultations: number;
  last_activity: string | null;
};
type RelatedName =
  | { full_name: string | null }
  | { full_name: string | null }[]
  | null;
type ReservationRow = {
  id: string;
  scheduled_at: string | null;
  status: string;
  senior: RelatedName;
  aidant: RelatedName;
  doctor: RelatedName;
};

const viewTitles: Record<AdminView, string> = {
  dashboard: "Tableau de bord",
  users: "Utilisateurs",
  doctors: "Médecins",
  seniors: "Seniors",
  credits: "Crédits aidants",
  requests: "Demandes d'inscription",
  applications: "Candidatures soignants",
};

const viewLinks: Record<AdminView, string> = {
  dashboard: "/espace/admin",
  users: "/espace/admin?view=users",
  doctors: "/espace/admin?view=doctors",
  seniors: "/espace/admin?view=seniors",
  credits: "/espace/admin?view=credits",
  requests: "/espace/admin?view=requests",
  applications: "/espace/admin?view=applications",
};

function isAdminView(value: string | null): value is AdminView {
  return Boolean(value && Object.hasOwn(viewTitles, value));
}

function relatedFullName(value: RelatedName) {
  const related = Array.isArray(value) ? (value[0] ?? null) : value;
  return related?.full_name ?? null;
}

function formatDashboardDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeZone: "Africa/Dakar",
  }).format(new Date(value));
}

function formatNotificationDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  }).format(new Date(value));
}

function reservationStatusLabel(status: string) {
  if (status === "a_venir") return "À venir";
  if (status === "termine") return "Terminé";
  if (status === "annule") return "Annulé";
  return status;
}

function AdminNotificationCenter() {
  const client = useMemo(() => getSupabaseBrowserClient(), []);
  const [notifications, setNotifications] = useState<AdminNotificationRow[]>(
    [],
  );
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationError, setNotificationError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const updatePanelPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = Math.max(0, Math.min(360, window.innerWidth - 32));
    const left = Math.max(
      16,
      Math.min(rect.right - width, window.innerWidth - width - 16),
    );
    const top = Math.max(
      12,
      Math.min(rect.bottom + 12, window.innerHeight - 160),
    );
    setPanelPosition({
      top,
      left,
      width,
      maxHeight: Math.max(160, window.innerHeight - top - 16),
    });
  }, []);

  useEffect(() => {
    let active = true;

    async function refreshNotifications() {
      const {
        data,
        error: queryError,
        count,
      } = await client
        .from("caregiver_applications")
        .select("id, full_name, email, created_at", { count: "exact" })
        .eq("status", "nouvelle")
        .order("created_at", { ascending: false })
        .limit(6);

      if (!active) return;
      if (queryError) {
        console.error(
          "Could not load admin application notifications:",
          queryError.code,
        );
        setNotificationError("Impossible de charger les notifications.");
        return;
      }

      setNotifications(data ?? []);
      setNotificationCount(count ?? 0);
      setNotificationError("");
    }

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshNotifications();
      }
    };

    void refreshNotifications();
    const intervalId = window.setInterval(refreshWhenVisible, 15000);
    window.addEventListener("focus", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [client]);

  useEffect(() => {
    if (!isOpen) return;

    updatePanelPosition();

    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !notificationRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", updatePanelPosition);
      window.removeEventListener("scroll", updatePanelPosition, true);
    };
  }, [isOpen, updatePanelPosition]);

  const notificationLabel =
    notificationCount === 1
      ? "1 nouvelle candidature"
      : `${notificationCount} nouvelles candidatures`;

  return (
    <div className="admin-notification-center" ref={notificationRef}>
      <button
        ref={triggerRef}
        type="button"
        className="admin-notification-trigger"
        aria-label={
          notificationCount
            ? `Notifications : ${notificationLabel}`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-controls="admin-notifications-panel"
        onClick={() => {
          if (!isOpen) updatePanelPosition();
          setIsOpen((open) => !open);
        }}
      >
        <Bell size={20} aria-hidden="true" />
        {notificationCount > 0 && (
          <span className="admin-notification-badge" aria-hidden="true">
            {notificationCount > 9 ? "9+" : notificationCount}
          </span>
        )}
      </button>
      {isOpen && (
        <section
          id="admin-notifications-panel"
          className="admin-notification-panel"
          aria-label="Notifications des candidatures"
          style={panelPosition ?? undefined}
        >
          <div className="admin-notification-panel-heading">
            <div>
              <p>Notifications</p>
              <span>{notificationLabel}</span>
            </div>
            <Bell size={18} aria-hidden="true" />
          </div>
          {notificationError && (
            <p className="admin-notification-error" role="alert">
              {notificationError}
            </p>
          )}
          {notifications.length ? (
            <div className="admin-notification-list">
              {notifications.map((notification) => (
                <Link
                  key={notification.id}
                  className="admin-notification-item"
                  href={`/espace/admin?view=applications&application=${encodeURIComponent(notification.id)}`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="admin-notification-item-icon">
                    <Bell size={16} aria-hidden="true" />
                  </span>
                  <span className="admin-notification-item-content">
                    <strong>{notification.full_name}</strong>
                    <span>{notification.email}</span>
                    <time dateTime={notification.created_at}>
                      {formatNotificationDate(notification.created_at)}
                    </time>
                  </span>
                  <ArrowUpRight
                    className="admin-notification-item-arrow"
                    size={16}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          ) : !notificationError ? (
            <p className="admin-notification-empty">
              Aucune nouvelle candidature pour le moment.
            </p>
          ) : null}
          {notificationCount > notifications.length && (
            <Link
              className="admin-notification-all"
              href="/espace/admin?view=applications"
              onClick={() => setIsOpen(false)}
            >
              Voir toutes les candidatures
            </Link>
          )}
        </section>
      )}
    </div>
  );
}

function AdminWorkspace() {
  const searchParams = useSearchParams();
  const rawView = searchParams.get("view");
  const view: AdminView = isAdminView(rawView) ? rawView : "dashboard";
  const selectedApplicationId = searchParams.get("application");
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [seniors, setSeniors] = useState<SeniorRow[]>([]);
  const [doctors, setDoctors] = useState<ProfileRow[]>([]);
  const [aidants, setAidants] = useState<ProfileRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [doctorActivity, setDoctorActivity] = useState<DoctorActivityRow[]>([]);
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [notificationRefreshKey, setNotificationRefreshKey] = useState(0);

  const client = useMemo(() => getSupabaseBrowserClient(), []);

  const loadView = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError("");

    if (view === "dashboard") {
      const [
        seniorResult,
        aidantCountResult,
        appointmentResult,
        consultationResult,
        doctorsResult,
        reservationsResult,
      ] = await Promise.all([
        client
          .from("seniors")
          .select("id, primary_doctor_id", { count: "exact" }),
        client
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "aidant"),
        client
          .from("appointments")
          .select("doctor_id", { count: "exact" })
          .eq("status", "a_venir"),
        client
          .from("consultations")
          .select("doctor_id, created_at", { count: "exact" })
          .eq("status", "valide"),
        client
          .from("profiles")
          .select("id, email, full_name")
          .eq("role", "medecin")
          .order("full_name"),
        client
          .from("appointments")
          .select(
            "id, scheduled_at, status, created_at, senior:seniors!appointments_senior_id_fkey(full_name), aidant:profiles!appointments_aidant_id_fkey(full_name), doctor:profiles!appointments_doctor_id_fkey(full_name)",
          )
          .neq("status", "annule")
          .order("created_at", { ascending: false })
          .limit(4),
      ]);
      const results = [
        seniorResult,
        aidantCountResult,
        appointmentResult,
        consultationResult,
        doctorsResult,
        reservationsResult,
      ];
      const failed = results.find((result) => result.error);
      if (failed?.error) {
        console.error("Could not load admin dashboard:", failed.error.code);
        setError("Impossible de charger le tableau de bord.");
      } else {
        const patientCounts = new Map<string, number>();
        for (const senior of seniorResult.data ?? []) {
          if (!senior.primary_doctor_id) continue;
          patientCounts.set(
            senior.primary_doctor_id,
            (patientCounts.get(senior.primary_doctor_id) ?? 0) + 1,
          );
        }

        const upcomingCounts = new Map<string, number>();
        for (const appointment of appointmentResult.data ?? []) {
          if (!appointment.doctor_id) continue;
          upcomingCounts.set(
            appointment.doctor_id,
            (upcomingCounts.get(appointment.doctor_id) ?? 0) + 1,
          );
        }

        const completedCounts = new Map<string, number>();
        const lastActivityByDoctor = new Map<string, string>();
        for (const consultation of consultationResult.data ?? []) {
          if (!consultation.doctor_id) continue;
          completedCounts.set(
            consultation.doctor_id,
            (completedCounts.get(consultation.doctor_id) ?? 0) + 1,
          );
          const currentActivity = lastActivityByDoctor.get(
            consultation.doctor_id,
          );
          if (!currentActivity || consultation.created_at > currentActivity) {
            lastActivityByDoctor.set(
              consultation.doctor_id,
              consultation.created_at,
            );
          }
        }

        setCounts({
          seniors: seniorResult.count ?? 0,
          aidants: aidantCountResult.count ?? 0,
          medecins: doctorsResult.data?.length ?? 0,
          appointments: appointmentResult.count ?? 0,
          consultations: consultationResult.count ?? 0,
        });
        setDoctorActivity(
          (doctorsResult.data ?? []).map((doctor) => ({
            ...doctor,
            patients: patientCounts.get(doctor.id) ?? 0,
            upcoming_appointments: upcomingCounts.get(doctor.id) ?? 0,
            completed_consultations: completedCounts.get(doctor.id) ?? 0,
            last_activity: lastActivityByDoctor.get(doctor.id) ?? null,
          })),
        );
        setReservations(
          (reservationsResult.data ?? []).map((reservation) => ({
            id: reservation.id,
            scheduled_at: reservation.scheduled_at,
            status: reservation.status,
            senior: reservation.senior,
            aidant: reservation.aidant,
            doctor: reservation.doctor,
          })),
        );
      }
    } else if (view === "users") {
      const { data, error: queryError } = await client
        .from("profiles")
        .select("id, email, full_name, phone, role, mfa_enabled, created_at")
        .order("created_at", { ascending: false });
      if (queryError) {
        console.error("Could not load admin users:", queryError.code);
        setError("Impossible de charger les utilisateurs.");
      } else {
        setUsers(data ?? []);
      }
    } else if (view === "doctors") {
      const { data, error: queryError } = await client
        .from("profiles")
        .select("id, email, full_name, phone, role, mfa_enabled, created_at")
        .eq("role", "medecin")
        .order("full_name");
      if (queryError) {
        console.error("Could not load admin doctors:", queryError.code);
        setError("Impossible de charger les comptes médecins.");
      } else {
        setDoctors(data ?? []);
      }
    } else if (view === "seniors") {
      const [seniorResult, profilesResult] = await Promise.all([
        client
          .from("seniors")
          .select(
            "id, full_name, consent_status, aidant_id, primary_doctor_id, primary_doctor_name, created_at, creator:profiles!seniors_created_by_fkey(full_name)",
          )
          .order("created_at", { ascending: false }),
        client
          .from("profiles")
          .select("id, email, full_name, phone, role, mfa_enabled, created_at")
          .eq("role", "medecin")
          .order("full_name"),
      ]);
      if (seniorResult.error || profilesResult.error) {
        const issue = seniorResult.error ?? profilesResult.error;
        console.error("Could not load admin seniors:", issue?.code);
        setError("Impossible de charger les dossiers seniors ou les médecins.");
      } else {
        setSeniors(
          (seniorResult.data ?? []).map((senior) => {
            const creator = Array.isArray(senior.creator)
              ? senior.creator[0]
              : senior.creator;
            return {
              ...senior,
              created_by_name: creator?.full_name ?? null,
            };
          }),
        );
        setDoctors(profilesResult.data ?? []);
      }
    } else if (view === "credits") {
      const [aidantsResult, movementResult, balanceResult] = await Promise.all([
        client
          .from("profiles")
          .select("id, email, full_name, phone, role, mfa_enabled, created_at")
          .eq("role", "aidant")
          .order("full_name"),
        client
          .from("movements")
          .select("id, aidant_id, amount, type, note, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        client.from("aidant_balances").select("aidant_id, balance"),
      ]);
      const issue =
        aidantsResult.error ?? movementResult.error ?? balanceResult.error;
      if (issue) {
        console.error("Could not load credit records:", issue.code);
        setError("Impossible de charger les crédits et mouvements.");
      } else {
        setAidants(aidantsResult.data ?? []);
        setMovements(movementResult.data ?? []);
        setBalances(
          Object.fromEntries(
            (balanceResult.data ?? []).map((row) => [
              row.aidant_id,
              row.balance,
            ]),
          ),
        );
      }
    } else if (view === "requests") {
      const { data, error: queryError } = await client
        .from("aidant_requests")
        .select(
          "id, full_name, email, phone, message, forfait, status, created_user_id, created_at",
        )
        .order("created_at", { ascending: false });
      if (queryError) {
        console.error(
          "Could not load family access requests:",
          queryError.code,
        );
        setError("Impossible de charger les demandes d’inscription.");
      } else {
        setRequests(data ?? []);
      }
    } else if (view === "applications") {
      const { data, error: queryError } = await client
        .from("caregiver_applications")
        .select(
          "id, full_name, profession, email, phone, message, status, created_at",
        )
        .order("created_at", { ascending: false });
      if (queryError) {
        console.error(
          "Could not load caregiver applications:",
          queryError.code,
        );
        setError("Impossible de charger les candidatures.");
      } else {
        setApplications(data ?? []);
      }
    }

    setLoading(false);
  }, [client, profile, view]);

  useEffect(() => {
    void loadView();
  }, [loadView]);

  useEffect(() => {
    if (view !== "applications" || loading || !selectedApplicationId) return;
    const target = document.getElementById(
      `admin-application-${selectedApplicationId}`,
    );
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loading, selectedApplicationId, view]);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy("create-user");
    setError("");
    setSuccess("");
    const { error: rpcError } = await client.rpc("admin_create_user", {
      p_email: String(fields.get("email") ?? "")
        .trim()
        .toLowerCase(),
      p_full_name: String(fields.get("full_name") ?? "").trim() || null,
      p_role: String(fields.get("role") ?? "aidant"),
    });
    if (rpcError) {
      console.error("Could not create admin user:", rpcError.code);
      setError(
        "Le compte n’a pas pu être créé. Vérifiez que l’adresse n’est pas déjà utilisée.",
      );
    } else {
      setSuccess(
        "Compte créé. La personne pourra demander un code OTP avec cette adresse.",
      );
      form.reset();
      setShowCreateUser(false);
      await loadView();
    }
    setBusy("");
  }

  async function updateUser(
    user: ProfileRow,
    updates: Partial<
      Pick<ProfileRow, "full_name" | "email" | "phone" | "role">
    >,
  ): Promise<boolean> {
    const updatedUser = { ...user, ...updates };
    setBusy(user.id);
    setError("");
    setSuccess("");
    const { error: rpcError } = await client.rpc("admin_update_user", {
      p_user_id: user.id,
      p_full_name: updatedUser.full_name,
      p_email: updatedUser.email,
      p_phone: updatedUser.phone,
      p_role: updatedUser.role,
    });
    if (rpcError) {
      console.error("Could not update admin user:", rpcError.code);
      setError(
        "Les informations de l’utilisateur n’ont pas pu être modifiées.",
      );
      setBusy("");
      return false;
    }
    setUsers((current) =>
      current.map((item) => (item.id === user.id ? updatedUser : item)),
    );
    setSuccess("Utilisateur modifié.");
    setBusy("");
    return true;
  }

  async function deleteUser(user: ProfileRow) {
    if (
      user.id === profile?.id ||
      !window.confirm(`Supprimer le compte ${user.email} ?`)
    )
      return;
    setBusy(user.id);
    setError("");
    const { error: rpcError } = await client.rpc("admin_delete_user", {
      p_user_id: user.id,
    });
    if (rpcError) {
      console.error("Could not delete user:", rpcError.code);
      setError("Le compte n’a pas pu être supprimé.");
    } else {
      setUsers((current) => current.filter((item) => item.id !== user.id));
      setSuccess("Compte supprimé.");
    }
    setBusy("");
  }

  async function addMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const aidantId = String(fields.get("aidant_id") ?? "");
    const value = Number(fields.get("amount"));
    const type = String(fields.get("type") ?? "Ajout");
    if (!aidantId || !Number.isInteger(value) || value <= 0) {
      setError("Choisissez un aidant et un nombre de crédits positif.");
      return;
    }
    setBusy("movement");
    setError("");
    setSuccess("");
    const { error: insertError } = await client.from("movements").insert({
      aidant_id: aidantId,
      senior_id: String(fields.get("senior_id") ?? "") || null,
      amount: type === "Retrait" ? -value : value,
      type,
      note: String(fields.get("note") ?? "").trim() || null,
      created_by: profile?.id,
    });
    if (insertError) {
      console.error("Could not add credit movement:", insertError.code);
      setError("Le mouvement de crédits n’a pas pu être enregistré.");
    } else {
      setSuccess("Mouvement de crédits enregistré.");
      form.reset();
      await loadView();
    }
    setBusy("");
  }

  async function changeRequestStatus(request: RequestRow, status: string) {
    setBusy(request.id);
    setError("");
    setSuccess("");
    let createdUserId = request.created_user_id;
    let createdNewAccount = false;

    if (status === "validee" && !createdUserId) {
      const { data: existingProfile, error: profileError } = await client
        .from("profiles")
        .select("id, role")
        .eq("email", request.email)
        .maybeSingle();
      if (profileError) {
        console.error("Could not look up request profile:", profileError.code);
        setError("Impossible de vérifier si ce compte existe déjà.");
        setBusy("");
        return;
      }
      if (existingProfile) {
        if (existingProfile.role !== "aidant") {
          setError(
            "Cette adresse est déjà associée à un compte avec un autre rôle.",
          );
          setBusy("");
          return;
        }
        createdUserId = existingProfile.id;
      } else {
        const { data: newUserId, error: createError } = await client.rpc(
          "admin_create_user",
          {
            p_email: request.email,
            p_full_name: request.full_name,
            p_role: "aidant",
          },
        );
        if (createError) {
          console.error(
            "Could not create approved family account:",
            createError.code,
          );
          setError(
            "La demande n’est pas validée : la création du compte a échoué.",
          );
          setBusy("");
          return;
        }
        createdUserId = newUserId;
        createdNewAccount = true;
      }
    }

    const { error: updateError } = await client
      .from("aidant_requests")
      .update({ status, created_user_id: createdUserId })
      .eq("id", request.id);
    if (updateError) {
      console.error("Could not update family request:", updateError.code);
      setError(
        "Le compte a été traité mais la demande n’a pas pu être mise à jour.",
      );
    } else {
      setRequests((current) =>
        current.map((item) =>
          item.id === request.id
            ? { ...item, status, created_user_id: createdUserId }
            : item,
        ),
      );
      setSuccess(
        status === "validee"
          ? createdNewAccount
            ? `Compte aidant créé pour ${request.full_name}. Prévenez-le qu’il peut se connecter avec son e-mail.`
            : `Compte aidant associé à ${request.full_name}. Il peut se connecter avec son e-mail.`
          : "Statut de la demande mis à jour.",
      );
    }
    setBusy("");
  }

  async function ensureDoctorAccount(
    application: ApplicationRow,
  ): Promise<"created" | "existing" | null> {
    const email = application.email.trim().toLowerCase();
    const { data: existingProfile, error: profileError } = await client
      .from("profiles")
      .select("id, role")
      .eq("email", email)
      .maybeSingle();

    if (profileError) {
      console.error("Could not look up caregiver account:", profileError.code);
      setError("Impossible de vérifier le compte de cette candidature.");
      return null;
    }

    if (existingProfile) {
      if (existingProfile.role !== "medecin") {
        setError(
          "Cette adresse est déjà associée à un compte avec un autre rôle. Vérifiez le compte avant de poursuivre.",
        );
        return null;
      }
      return "existing";
    }

    const { error: createError } = await client.rpc("admin_create_user", {
      p_email: email,
      p_full_name: application.full_name,
      p_role: "medecin",
    });
    if (createError) {
      console.error(
        "Could not create approved doctor account:",
        createError.code,
      );
      setError(
        "Le compte Médecin n’a pas pu être créé. Vérifiez l’adresse et réessayez.",
      );
      return null;
    }
    return "created";
  }

  async function updateApplicationStatus(
    application: ApplicationRow,
    status: string,
  ) {
    setBusy(application.id);
    setError("");
    setSuccess("");
    let accountResult: "created" | "existing" | null = null;

    if (status === "acceptee") {
      accountResult = await ensureDoctorAccount(application);
      if (!accountResult) {
        setBusy("");
        return;
      }
    }

    const { error: updateError } = await client
      .from("caregiver_applications")
      .update({ status })
      .eq("id", application.id);
    if (updateError) {
      console.error(
        "Could not update caregiver application:",
        updateError.code,
      );
      setError(
        accountResult
          ? "Le compte Médecin est prêt, mais le statut de la candidature n’a pas pu être modifié. Réessayez."
          : "Le statut de la candidature n’a pas pu être modifié.",
      );
    } else {
      setApplications((current) =>
        current.map((item) =>
          item.id === application.id ? { ...item, status } : item,
        ),
      );
      setNotificationRefreshKey((current) => current + 1);
      setSuccess(
        status === "acceptee"
          ? accountResult === "created"
            ? `Candidature acceptée et compte Médecin créé pour ${application.full_name}. La personne peut demander un code OTP avec cette adresse.`
            : `Candidature acceptée; le compte Médecin de ${application.full_name} existe déjà.`
          : "Statut de la candidature mis à jour.",
      );
    }
    setBusy("");
  }

  async function deleteApplication(application: ApplicationRow) {
    if (
      !window.confirm(`Supprimer la candidature de ${application.full_name} ?`)
    )
      return;
    setBusy(application.id);
    setError("");
    const { error: deleteError } = await client
      .from("caregiver_applications")
      .delete()
      .eq("id", application.id);
    if (deleteError) {
      console.error(
        "Could not delete caregiver application:",
        deleteError.code,
      );
      setError("La candidature n’a pas pu être supprimée.");
    } else {
      setApplications((current) =>
        current.filter((item) => item.id !== application.id),
      );
      setNotificationRefreshKey((current) => current + 1);
      setSuccess("Candidature supprimée.");
    }
    setBusy("");
  }

  async function deleteRequest(request: RequestRow) {
    if (!window.confirm(`Supprimer la demande de ${request.full_name} ?`))
      return;
    setBusy(request.id);
    setError("");
    const { error: deleteError } = await client
      .from("aidant_requests")
      .delete()
      .eq("id", request.id);
    if (deleteError) {
      console.error("Could not delete family request:", deleteError.code);
      setError("La demande n’a pas pu être supprimée.");
    } else {
      setRequests((current) =>
        current.filter((item) => item.id !== request.id),
      );
      setSuccess("Demande supprimée.");
    }
    setBusy("");
  }

  return (
    <PortalAccess requiredRole="admin">
      {profile && (
        <PortalShell
          appRole="admin"
          email={profile.email}
          title={viewTitles[view]}
          eyebrow={
            view === "dashboard"
              ? "PILOTAGE"
              : view === "credits"
                ? "ALLOCATIONS"
                : view === "requests"
                  ? "INSCRIPTIONS À VALIDER"
                  : "GESTION"
          }
          activeHref={viewLinks[view]}
          headerTools={<AdminNotificationCenter key={notificationRefreshKey} />}
          narrow={
            view === "users" ||
            view === "dashboard" ||
            view === "seniors" ||
            view === "credits" ||
            view === "requests"
          }
          headerAction={
            view === "users" ? (
              <button
                type="button"
                className="portal-button gold"
                onClick={() => setShowCreateUser((visible) => !visible)}
              >
                {showCreateUser ? "Fermer" : "+ Créer un utilisateur"}
              </button>
            ) : undefined
          }
        >
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          {success && <output className="portal-success">{success}</output>}
          {loading ? (
            <p className="portal-muted">Chargement…</p>
          ) : view === "dashboard" ? (
            <DashboardView
              counts={counts}
              doctorActivity={doctorActivity}
              reservations={reservations}
            />
          ) : view === "users" ? (
            <UsersView
              users={users}
              currentUserId={profile.id}
              busy={busy}
              error={error}
              showCreateForm={showCreateUser}
              onCancelCreate={() => setShowCreateUser(false)}
              onCreate={createUser}
              onUpdate={updateUser}
              onDelete={deleteUser}
            />
          ) : view === "doctors" ? (
            <DoctorsView doctors={doctors} />
          ) : view === "seniors" ? (
            <SeniorsView seniors={seniors} doctors={doctors} />
          ) : view === "credits" ? (
            <CreditsView
              aidants={aidants}
              movements={movements}
              balances={balances}
              busy={busy}
              error={error}
              onAdd={addMovement}
            />
          ) : view === "requests" ? (
            <RequestsView
              requests={requests}
              busy={busy}
              onStatus={changeRequestStatus}
              onDelete={deleteRequest}
            />
          ) : (
            <ApplicationsView
              applications={applications}
              selectedApplicationId={selectedApplicationId}
              busy={busy}
              onStatus={updateApplicationStatus}
              onDelete={deleteApplication}
            />
          )}
        </PortalShell>
      )}
    </PortalAccess>
  );
}

function DashboardView({
  counts,
  doctorActivity,
  reservations,
}: {
  counts: Record<string, number>;
  doctorActivity: DoctorActivityRow[];
  reservations: ReservationRow[];
}) {
  const values = [
    { label: "Seniors", count: counts.seniors ?? 0, icon: UsersRound },
    { label: "Aidants", count: counts.aidants ?? 0, icon: HeartHandshake },
    { label: "Médecins", count: counts.medecins ?? 0, icon: Stethoscope },
    {
      label: "Consultations réalisées",
      count: counts.consultations ?? 0,
      icon: ClipboardCheck,
    },
    {
      label: "RDV à venir",
      count: counts.appointments ?? 0,
      icon: CalendarClock,
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="portal-grid stats admin-dashboard-stats">
        {values.map(({ label, count, icon: Icon }) => (
          <article
            className="portal-card portal-stat admin-dashboard-stat"
            key={label}
          >
            <span className="admin-dashboard-icon" aria-hidden="true">
              <Icon size={16} strokeWidth={2} />
            </span>
            <strong>{count}</strong>
            <span className="admin-dashboard-stat-label">{label}</span>
          </article>
        ))}
      </div>

      <section className="portal-section admin-dashboard-section">
        <header>
          <h2>Activité des médecins</h2>
        </header>
        <div className="portal-card portal-table-wrap">
          <table className="portal-table admin-dashboard-table">
            <thead>
              <tr>
                <th>Médecin</th>
                <th>Patients</th>
                <th>RDV à venir</th>
                <th>Consultations réalisées</th>
                <th>Dernière activité</th>
              </tr>
            </thead>
            <tbody>
              {doctorActivity.map((doctor) => (
                <tr key={doctor.id}>
                  <td>{doctor.full_name || doctor.email}</td>
                  <td>{doctor.patients}</td>
                  <td>{doctor.upcoming_appointments}</td>
                  <td className="admin-dashboard-completed">
                    {doctor.completed_consultations}
                  </td>
                  <td>{formatDashboardDate(doctor.last_activity)}</td>
                </tr>
              ))}
              {doctorActivity.length === 0 && (
                <tr>
                  <td colSpan={5} className="portal-empty">
                    Aucun médecin enregistré.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="portal-section admin-dashboard-section">
        <header>
          <h2>Dernières réservations</h2>
        </header>
        <div className="portal-card portal-table-wrap">
          <table className="portal-table admin-dashboard-table">
            <thead>
              <tr>
                <th>Senior</th>
                <th>Réservé par</th>
                <th>Médecin</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{relatedFullName(reservation.senior) || "Senior"}</td>
                  <td>{relatedFullName(reservation.aidant) || "—"}</td>
                  <td>{relatedFullName(reservation.doctor) || "—"}</td>
                  <td>
                    {reservation.scheduled_at
                      ? new Intl.DateTimeFormat("fr-FR", {
                          dateStyle: "short",
                          timeStyle: "short",
                          timeZone: "Africa/Dakar",
                        }).format(new Date(reservation.scheduled_at))
                      : "À planifier"}
                  </td>
                  <td>
                    <span
                      className="admin-status-badge"
                      data-status={reservation.status}
                    >
                      {reservationStatusLabel(reservation.status)}
                    </span>
                  </td>
                </tr>
              ))}
              {reservations.length === 0 && (
                <tr>
                  <td colSpan={5} className="portal-empty">
                    Aucune réservation.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function UsersView({
  users,
  currentUserId,
  busy,
  error,
  showCreateForm,
  onCancelCreate,
  onCreate,
  onUpdate,
  onDelete,
}: {
  users: ProfileRow[];
  currentUserId: string;
  busy: string;
  error: string;
  showCreateForm: boolean;
  onCancelCreate: () => void;
  onCreate: (event: FormEvent<HTMLFormElement>) => void;
  onUpdate: (
    user: ProfileRow,
    updates: Partial<
      Pick<ProfileRow, "full_name" | "email" | "phone" | "role">
    >,
  ) => Promise<boolean>;
  onDelete: (user: ProfileRow) => void;
}) {
  const [editingUser, setEditingUser] = useState<ProfileRow | null>(null);
  const [editValidationError, setEditValidationError] = useState("");
  const editDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = editDialogRef.current;
    if (editingUser && dialog && !dialog.open) dialog.showModal();
  }, [editingUser]);

  async function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingUser) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "")
      .trim()
      .toLowerCase();
    const role = String(fields.get("role") ?? "");
    if (!email || !isProfileRole(role)) {
      setEditValidationError("Vérifiez l’adresse e-mail et le rôle.");
      return;
    }

    setEditValidationError("");
    const saved = await onUpdate(editingUser, {
      full_name: String(fields.get("full_name") ?? "").trim() || null,
      email,
      phone: String(fields.get("phone") ?? "").trim() || null,
      role,
    });
    if (saved) setEditingUser(null);
  }

  return (
    <>
      {showCreateForm && (
        <section className="portal-card pad admin-user-create">
          <header className="admin-user-create-heading">
            <div>
              <h2>Créer un utilisateur</h2>
              <p className="portal-muted">
                Le compte sera créé sans mot de passe ; la personne se
                connectera par code e-mail.
              </p>
            </div>
            <button
              type="button"
              className="portal-button"
              onClick={onCancelCreate}
            >
              Annuler
            </button>
          </header>
          <form className="portal-form" onSubmit={onCreate}>
            <div className="portal-form-grid">
              <div className="portal-field">
                <label htmlFor="user-name">Nom complet</label>
                <input id="user-name" name="full_name" maxLength={120} />
              </div>
              <div className="portal-field">
                <label htmlFor="user-email">Adresse e-mail *</label>
                <input
                  id="user-email"
                  name="email"
                  type="email"
                  maxLength={254}
                  required
                />
              </div>
              <div className="portal-field">
                <label htmlFor="user-role">Rôle</label>
                <select id="user-role" name="role">
                  <option value="aidant">Aidant</option>
                  <option value="medecin">Médecin</option>
                  <option value="admin">Administration</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="portal-button gold"
              disabled={busy === "create-user"}
            >
              {busy === "create-user" ? "Création…" : "Créer un utilisateur"}
            </button>
          </form>
        </section>
      )}

      <section className="portal-section portal-card portal-table-wrap admin-users-table-wrap">
        <table className="portal-table admin-users-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Rôle</th>
              <th>Créé le</th>
              <th>MFA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="admin-user-identity">
                    <span
                      className="admin-user-avatar"
                      aria-hidden="true"
                      style={{ backgroundColor: userAvatarColor(user.email) }}
                    >
                      {userInitials(user)}
                    </span>
                    <span className="admin-user-copy">
                      <strong>{user.full_name || "Sans nom"}</strong>
                      <span className="portal-muted">{user.email}</span>
                    </span>
                  </div>
                </td>
                <td>
                  <select
                    className="admin-user-role"
                    data-role={user.role}
                    aria-label={`Rôle de ${user.email}`}
                    value={user.role}
                    disabled={busy === user.id}
                    onChange={(event) =>
                      void onUpdate(user, {
                        role: event.target.value as ProfileRow["role"],
                      })
                    }
                  >
                    <option value="aidant">Aidant</option>
                    <option value="medecin">Médecin</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                  {new Intl.DateTimeFormat("fr-FR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(user.created_at))}
                </td>
                <td>{user.mfa_enabled ? "Activée" : "—"}</td>
                <td>
                  <div className="admin-user-actions">
                    <button
                      className="portal-button"
                      type="button"
                      disabled={busy === user.id}
                      onClick={() => {
                        setEditValidationError("");
                        setEditingUser(user);
                      }}
                    >
                      Modifier
                    </button>
                    <button
                      className="portal-button danger"
                      type="button"
                      disabled={user.id === currentUserId || busy === user.id}
                      onClick={() => onDelete(user)}
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="portal-empty">
                  Aucun utilisateur.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {editingUser && (
        <dialog
          ref={editDialogRef}
          className="portal-card pad admin-user-dialog"
          aria-labelledby="edit-user-title"
          onCancel={(event) => {
            event.preventDefault();
            setEditingUser(null);
          }}
        >
          <header className="admin-user-dialog-heading">
            <h2 id="edit-user-title">Modifier l'utilisateur</h2>
            <button
              type="button"
              className="admin-user-dialog-close"
              aria-label="Fermer"
              onClick={() => setEditingUser(null)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>
          <p className="admin-user-dialog-description">
            Mettez à jour les informations du compte. Modifier l’e-mail change
            l’adresse de connexion de la personne.
          </p>
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          {editValidationError && (
            <p className="portal-error" role="alert">
              {editValidationError}
            </p>
          )}
          <form
            className="portal-form admin-user-edit-form"
            onSubmit={saveUser}
          >
            <div className="portal-field full">
              <label htmlFor="edit-user-name">Nom complet</label>
              <input
                id="edit-user-name"
                name="full_name"
                defaultValue={editingUser.full_name ?? ""}
                maxLength={120}
                autoFocus
              />
            </div>
            <div className="portal-field">
              <label htmlFor="edit-user-email">Adresse e-mail</label>
              <input
                id="edit-user-email"
                name="email"
                type="email"
                defaultValue={editingUser.email}
                maxLength={254}
                required
              />
            </div>
            <div className="portal-field">
              <label htmlFor="edit-user-phone">
                Téléphone <span>(optionnel)</span>
              </label>
              <input
                id="edit-user-phone"
                name="phone"
                type="tel"
                defaultValue={editingUser.phone ?? ""}
                maxLength={40}
              />
            </div>
            <div className="portal-field full">
              <label htmlFor="edit-user-role">Rôle</label>
              <select
                id="edit-user-role"
                name="role"
                defaultValue={editingUser.role}
              >
                <option value="aidant">Aidant</option>
                <option value="medecin">Médecin</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="admin-user-dialog-actions">
              <button
                type="submit"
                className="portal-button primary"
                disabled={busy === editingUser.id}
              >
                {busy === editingUser.id ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}

function isProfileRole(value: string): value is ProfileRow["role"] {
  return value === "aidant" || value === "medecin" || value === "admin";
}

function userInitials(user: ProfileRow) {
  const label = (user.full_name || user.email.split("@")[0]).trim();
  const parts = label.split(/[\s._-]+/).filter(Boolean);
  return (
    parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : label.slice(0, 2)
  ).toUpperCase();
}

function userAvatarColor(email: string) {
  const colors = ["#a58a32", "#4b5c72", "#bc6039", "#17836d", "#bf639b"];
  const hash = Array.from(email).reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    0,
  );
  return colors[hash % colors.length];
}

function DoctorsView({ doctors }: { doctors: ProfileRow[] }) {
  return (
    <section className="portal-card portal-table-wrap">
      <div className="admin-doctors-heading">
        <strong>Comptes médecins</strong>
        <a href={viewLinks.applications}>Voir les candidatures</a>
      </div>
      <table className="portal-table">
        <thead>
          <tr>
            <th>Médecin</th>
            <th>Adresse e-mail</th>
            <th>Téléphone</th>
            <th>Compte créé le</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map((doctor) => (
            <tr key={doctor.id}>
              <td>{doctor.full_name || "Sans nom"}</td>
              <td>{doctor.email}</td>
              <td>{doctor.phone || "—"}</td>
              <td>
                {new Intl.DateTimeFormat("fr-FR", {
                  dateStyle: "short",
                }).format(new Date(doctor.created_at))}
              </td>
            </tr>
          ))}
          {doctors.length === 0 && (
            <tr>
              <td colSpan={4} className="portal-empty">
                Aucun compte médecin. Créez-en un dans Utilisateurs.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

function SeniorsView({
  seniors,
  doctors,
}: {
  seniors: SeniorRow[];
  doctors: ProfileRow[];
}) {
  const doctorNames = new Map(
    doctors.map((doctor) => [doctor.id, doctor.full_name || doctor.email]),
  );

  return (
    <>
      <p className="admin-seniors-description">
        Vue admin de tous les seniors. Les seniors sont créés par leur aidant
        (avec attestation de consentement) ; l’admin les supervise et assigne le
        médecin primaire via « Gérer ».
      </p>
      <section className="portal-card portal-table-wrap admin-seniors-table-wrap">
        <table className="portal-table admin-seniors-table">
          <thead>
            <tr>
              <th>Senior</th>
              <th>Consentement</th>
              <th>Médecin primaire</th>
              <th>Créé par</th>
              <th>Créé le</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {seniors.map((senior) => (
              <tr key={senior.id}>
                <td className="admin-senior-name">{senior.full_name}</td>
                <td>
                  <span
                    className="admin-consent-badge"
                    data-status={senior.consent_status}
                  >
                    {senior.consent_status === "obtenu"
                      ? "obtenu"
                      : "en attente"}
                  </span>
                </td>
                <td>
                  {senior.primary_doctor_name ||
                    (senior.primary_doctor_id
                      ? doctorNames.get(senior.primary_doctor_id)
                      : null) ||
                    "—"}
                </td>
                <td>{senior.created_by_name || "—"}</td>
                <td>
                  {new Intl.DateTimeFormat("fr-FR", {
                    dateStyle: "short",
                    timeZone: "Africa/Dakar",
                  }).format(new Date(senior.created_at))}
                </td>
                <td>
                  <Link
                    href={`/espace/admin/seniors/${senior.id}`}
                    className="portal-button admin-senior-manage"
                    aria-label={`Gérer ${senior.full_name}`}
                  >
                    Gérer
                  </Link>
                </td>
              </tr>
            ))}
            {seniors.length === 0 && (
              <tr>
                <td colSpan={6} className="portal-empty">
                  Aucun senior enregistré.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}

function CreditsView({
  aidants,
  movements,
  balances,
  busy,
  error,
  onAdd,
}: {
  aidants: ProfileRow[];
  movements: MovementRow[];
  balances: Record<string, number>;
  busy: string;
  error: string;
  onAdd: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [editingAidant, setEditingAidant] = useState<ProfileRow | null>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);
  const aidantsById = new Map(aidants.map((aidant) => [aidant.id, aidant]));

  useEffect(() => {
    const dialog = editDialogRef.current;
    if (editingAidant && dialog && !dialog.open) dialog.showModal();
  }, [editingAidant]);

  return (
    <>
      <div className="admin-credits-content">
        <p className="admin-credits-description">
          Allouez des crédits à un aidant. Chaque mouvement est enregistré dans
          le registre (audit log). 1 crédit = 1 visite médicale.
        </p>
        <div className="portal-list admin-credit-aidants">
          {aidants.map((aidant) => {
            const balance = balances[aidant.id] ?? 0;
            return (
              <article
                className="portal-card admin-credit-aidant"
                key={aidant.id}
              >
                <div className="admin-credit-aidant-identity">
                  <strong>{aidant.full_name || "Sans nom"}</strong>
                  <span>{aidant.email}</span>
                </div>
                <span className="admin-credit-balance">
                  {balance} {Math.abs(balance) > 1 ? "crédits" : "crédit"}
                </span>
                <button
                  type="button"
                  className="portal-button admin-credit-manage"
                  aria-label={`Gérer les crédits de ${aidant.full_name || aidant.email}`}
                  onClick={() => setEditingAidant(aidant)}
                >
                  Gérer
                </button>
              </article>
            );
          })}
          {aidants.length === 0 && (
            <div className="portal-card portal-empty">
              Aucun aidant enregistré.
            </div>
          )}
        </div>

        <section className="portal-section portal-card portal-table-wrap admin-credit-history">
          <header>
            <h2>Historique des mouvements</h2>
          </header>
          <table className="portal-table">
            <thead>
              <tr>
                <th>Aidant</th>
                <th>Date</th>
                <th>Opération</th>
                <th>Crédits</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((movement) => (
                <tr key={movement.id}>
                  <td>
                    {aidantsById.get(movement.aidant_id)?.full_name ||
                      aidantsById.get(movement.aidant_id)?.email ||
                      "Aidant"}
                  </td>
                  <td>
                    {new Intl.DateTimeFormat("fr-FR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(movement.created_at))}
                  </td>
                  <td>{movement.type}</td>
                  <td>
                    {movement.amount > 0 ? "+" : ""}
                    {movement.amount}
                  </td>
                  <td>{movement.note || "—"}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan={5} className="portal-empty">
                    Aucun mouvement enregistré.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>

      {editingAidant && (
        <dialog
          ref={editDialogRef}
          className="portal-card pad admin-user-dialog admin-credit-dialog"
          aria-labelledby="manage-credits-title"
          onCancel={(event) => {
            event.preventDefault();
            setEditingAidant(null);
          }}
        >
          <header className="admin-user-dialog-heading">
            <h2 id="manage-credits-title">
              Gérer les crédits —{" "}
              {editingAidant.full_name || editingAidant.email}
            </h2>
            <button
              type="button"
              className="admin-user-dialog-close"
              aria-label="Fermer"
              onClick={() => setEditingAidant(null)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          <form className="portal-form admin-credit-form" onSubmit={onAdd}>
            <input type="hidden" name="aidant_id" value={editingAidant.id} />
            <div className="portal-field">
              <label htmlFor="credit-type">Opération</label>
              <select
                id="credit-type"
                name="type"
                disabled={busy === "movement"}
              >
                <option value="Ajout">Ajouter des crédits</option>
                <option value="Retrait">Retirer des crédits</option>
              </select>
            </div>
            <div className="portal-field">
              <label htmlFor="credit-amount">Nombre de crédits</label>
              <input
                id="credit-amount"
                name="amount"
                type="number"
                min="1"
                step="1"
                defaultValue="1"
                required
                disabled={busy === "movement"}
              />
            </div>
            <div className="portal-field">
              <label htmlFor="credit-note">Note (optionnel)</label>
              <input
                id="credit-note"
                name="note"
                maxLength={500}
                placeholder="Forfait mensuel, ajustement…"
                disabled={busy === "movement"}
              />
            </div>
            <div className="admin-user-dialog-actions admin-credit-actions">
              <button
                type="button"
                className="portal-button"
                onClick={() => setEditingAidant(null)}
                disabled={busy === "movement"}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="portal-button gold"
                disabled={busy === "movement"}
              >
                {busy === "movement" ? "Enregistrement…" : "Valider"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}

function RequestsView({
  requests,
  busy,
  onStatus,
  onDelete,
}: {
  requests: RequestRow[];
  busy: string;
  onStatus: (request: RequestRow, status: string) => void;
  onDelete: (request: RequestRow) => void;
}) {
  return (
    <div className="portal-list admin-request-list">
      {requests.map((request) => (
        <article className="portal-card admin-request-card" key={request.id}>
          <div className="admin-request-heading">
            <div className="admin-request-name">
              <h2>{request.full_name}</h2>
              <span
                className="admin-request-status-pill"
                data-status={request.status}
              >
                {request.status === "validee"
                  ? "Validée"
                  : request.status === "refusee"
                    ? "Refusée"
                    : "Nouvelle"}
              </span>
            </div>
            <div className="admin-request-actions">
              <select
                className="admin-request-status-select"
                data-status={request.status}
                aria-label={`Statut de la demande de ${request.full_name}`}
                value={request.status}
                disabled={busy === request.id}
                onChange={(event) => onStatus(request, event.target.value)}
              >
                <option value="nouvelle">Nouvelle</option>
                <option value="validee">Validée</option>
                <option value="refusee">Refusée</option>
              </select>
              <button
                type="button"
                className="admin-request-delete"
                aria-label={`Supprimer la demande de ${request.full_name}`}
                disabled={busy === request.id}
                onClick={() => onDelete(request)}
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="admin-request-meta">
            <a href={`mailto:${request.email}`}>
              <Mail size={12} aria-hidden="true" />
              {request.email}
            </a>
            {request.phone && (
              <a href={`tel:${request.phone}`}>
                <Phone size={12} aria-hidden="true" />
                {request.phone}
              </a>
            )}
            <time dateTime={request.created_at}>
              {new Intl.DateTimeFormat("fr-FR", {
                dateStyle: "short",
                timeStyle: "short",
              }).format(new Date(request.created_at))}
            </time>
          </div>
          {request.message && (
            <p className="admin-request-message">« {request.message} »</p>
          )}
          {Boolean(request.forfait) && (
            <p className="admin-request-forfait">
              Forfait communiqué avec la demande.
            </p>
          )}
          {request.created_user_id && (
            <p className="admin-request-created">
              <Check size={13} aria-hidden="true" />
              Compte créé — l’aidant peut se connecter.
            </p>
          )}
        </article>
      ))}
      {!requests.length && (
        <div className="portal-card portal-empty">
          Aucune demande d’inscription.
        </div>
      )}
    </div>
  );
}

function ApplicationsView({
  applications,
  selectedApplicationId,
  busy,
  onStatus,
  onDelete,
}: {
  applications: ApplicationRow[];
  selectedApplicationId: string | null;
  busy: string;
  onStatus: (application: ApplicationRow, status: string) => void;
  onDelete: (application: ApplicationRow) => void;
}) {
  return (
    <div className="portal-list admin-applications-list">
      {applications.map((application) => (
        <article
          id={`admin-application-${application.id}`}
          className="portal-card admin-application-card"
          data-selected={application.id === selectedApplicationId}
          tabIndex={-1}
          key={application.id}
        >
          <div className="admin-application-content">
            <div className="admin-application-title">
              <h3>{application.full_name}</h3>
              <span
                className="admin-application-status-badge"
                data-status={application.status}
              >
                {application.status === "acceptee"
                  ? "Acceptée"
                  : application.status === "refusee"
                    ? "Refusée"
                    : application.status === "contactee"
                      ? "Contactée"
                      : "Nouvelle"}
              </span>
            </div>
            <div className="admin-application-contact">
              <span className="admin-application-profession">
                {application.profession || "Profession non précisée"}
              </span>
              <a href={`mailto:${application.email}`}>{application.email}</a>
              {application.phone && (
                <a href={`tel:${application.phone}`}>{application.phone}</a>
              )}
            </div>
            {application.message && (
              <p className="admin-application-message">{application.message}</p>
            )}
          </div>
          <div className="admin-application-actions">
            <label
              className="sr-only"
              htmlFor={`application-status-${application.id}`}
            >
              Statut de candidature de {application.full_name}
            </label>
            <select
              id={`application-status-${application.id}`}
              className="admin-application-status"
              data-status={application.status}
              value={application.status}
              disabled={busy === application.id}
              onChange={(event) => onStatus(application, event.target.value)}
            >
              <option value="nouvelle">Nouvelle</option>
              <option value="contactee">Contactée</option>
              <option value="acceptee">Acceptée</option>
              <option value="refusee">Refusée</option>
            </select>
            <p className="admin-application-account-note">
              Accepter crée le compte Médecin s’il n’existe pas, ou vérifie le
              compte existant.
            </p>
            <button
              type="button"
              className="portal-button admin-application-delete"
              disabled={busy === application.id}
              onClick={() => onDelete(application)}
            >
              Supprimer
            </button>
          </div>
        </article>
      ))}
      {!applications.length && (
        <div className="portal-card portal-empty">
          Aucune candidature soignant.
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="portal-message">
          Chargement de l’espace administration…
        </main>
      }
    >
      <AdminWorkspace />
    </Suspense>
  );
}
