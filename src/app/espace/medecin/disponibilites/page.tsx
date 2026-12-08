"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowLeft, Clock3, Save, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Availability = {
  id: string;
  weekday: number;
  start_time: string;
  end_time: string;
};

type AvailabilityRow = {
  key: string;
  id: string | null;
  start: string;
  end: string;
};

type TimePart = "hour" | "minute";

const hours = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0"),
);
const minutes = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0"),
);

function isCompleteTime(value: string) {
  return /^\d{2}:\d{2}$/.test(value);
}

function updateTimePart(value: string, part: TimePart, nextValue: string) {
  const [currentHour = "", currentMinute = ""] = value.split(":");
  const hour = part === "hour" ? nextValue : currentHour;
  const minute = part === "minute" ? nextValue : currentMinute;
  return hour || minute ? `${hour}:${minute}` : "";
}

function createEmptyRow(): AvailabilityRow {
  return {
    key: crypto.randomUUID(),
    id: null,
    start: "",
    end: "",
  };
}

const weekdays = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

export default function DoctorAvailabilityPage() {
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [slots, setSlots] = useState<Availability[]>([]);
  const [rowsByWeekday, setRowsByWeekday] = useState<
    Record<number, AvailabilityRow[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSlots = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError("");
    const { data, error: queryError } = await getSupabaseBrowserClient()
      .from("availabilities")
      .select("id, weekday, start_time, end_time")
      .eq("doctor_id", profile.id)
      .order("weekday")
      .order("start_time");

    if (queryError) {
      console.error("Could not load doctor availabilities:", queryError.code);
      setError("Impossible de charger vos disponibilités.");
    } else {
      const loadedSlots = data ?? [];
      setSlots(loadedSlots);
      setRowsByWeekday(
        Object.fromEntries(
          weekdays.map((_, weekday) => {
            const daySlots = loadedSlots.filter(
              (slot) => slot.weekday === weekday,
            );
            return [
              weekday,
              daySlots.length
                ? daySlots.map((slot) => ({
                    key: slot.id,
                    id: slot.id,
                    start: slot.start_time.slice(0, 5),
                    end: slot.end_time.slice(0, 5),
                  }))
                : [createEmptyRow()],
            ];
          }),
        ),
      );
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  function addRow(weekday: number) {
    setRowsByWeekday((current) => ({
      ...current,
      [weekday]: [...(current[weekday] ?? []), createEmptyRow()],
    }));
    setError("");
    setSuccess("");
  }

  function removeRow(weekday: number, rowKey: string) {
    setRowsByWeekday((current) => ({
      ...current,
      [weekday]: (current[weekday] ?? []).filter((row) => row.key !== rowKey),
    }));
    setError("");
    setSuccess("");
  }

  async function saveAvailability() {
    if (!profile) return;

    const rows = weekdays.flatMap((_, weekday) =>
      (rowsByWeekday[weekday] ?? []).map((row) => ({ weekday, row })),
    );
    const incompleteRow = rows.find(({ row }) => {
      const hasAnyTime = Boolean(row.start || row.end);
      return (
        hasAnyTime && (!isCompleteTime(row.start) || !isCompleteTime(row.end))
      );
    });
    if (incompleteRow) {
      setError(
        "Choisissez une heure et des minutes pour le début et la fin, ou supprimez la plage.",
      );
      return;
    }

    const invalidRow = rows.find(
      ({ row }) =>
        isCompleteTime(row.start) &&
        isCompleteTime(row.end) &&
        row.end <= row.start,
    );
    if (invalidRow) {
      setError("L’heure de fin doit être postérieure à l’heure de début.");
      return;
    }

    for (const [weekdayText, dayRows] of Object.entries(rowsByWeekday)) {
      const orderedRows = dayRows
        .filter((row) => isCompleteTime(row.start) && isCompleteTime(row.end))
        .sort((left, right) => left.start.localeCompare(right.start));
      if (
        orderedRows.some(
          (row, index) => index > 0 && row.start < orderedRows[index - 1].end,
        )
      ) {
        setError(
          `Les plages du ${weekdays[Number(weekdayText)].toLowerCase()} se chevauchent.`,
        );
        return;
      }
    }

    const currentRows = rows.filter(
      ({ row }) => isCompleteTime(row.start) && isCompleteTime(row.end),
    );
    const currentIds = new Set(
      currentRows.flatMap(({ row }) => (row.id ? [row.id] : [])),
    );
    const removedIds = slots
      .filter((slot) => !currentIds.has(slot.id))
      .map((slot) => slot.id);
    const changedRows = currentRows.filter(({ row }) => {
      if (!row.id) return false;
      const original = slots.find((slot) => slot.id === row.id);
      return (
        original &&
        (row.start !== original.start_time.slice(0, 5) ||
          row.end !== original.end_time.slice(0, 5))
      );
    });
    const newRows = currentRows.filter(({ row }) => !row.id);

    setSaving(true);
    setError("");
    setSuccess("");
    const client = getSupabaseBrowserClient();

    if (removedIds.length) {
      const { error: deleteError } = await client
        .from("availabilities")
        .delete()
        .eq("doctor_id", profile.id)
        .in("id", removedIds);
      if (deleteError) {
        console.error("Could not remove availabilities:", deleteError.code);
        await loadSlots();
        setError(
          "Les disponibilités supprimées n’ont pas pu être enregistrées.",
        );
        setSaving(false);
        return;
      }
    }

    for (const { row } of changedRows) {
      const { error: updateError } = await client
        .from("availabilities")
        .update({
          start_time: row.start,
          end_time: row.end,
        })
        .eq("id", row.id)
        .eq("doctor_id", profile.id);
      if (updateError) {
        console.error("Could not update availability:", updateError.code);
        await loadSlots();
        setError("Certaines disponibilités n’ont pas pu être enregistrées.");
        setSaving(false);
        return;
      }
    }

    if (newRows.length) {
      const { error: insertError } = await client.from("availabilities").insert(
        newRows.map(({ weekday, row }) => ({
          doctor_id: profile.id,
          weekday,
          start_time: row.start,
          end_time: row.end,
        })),
      );
      if (insertError) {
        console.error("Could not add availabilities:", insertError.code);
        await loadSlots();
        setError("Certaines disponibilités n’ont pas pu être enregistrées.");
        setSaving(false);
        return;
      }
    }

    await loadSlots();
    setSuccess("Vos disponibilités ont été enregistrées.");
    setSaving(false);
  }

  return (
    <PortalAccess requiredRole="medecin">
      {profile && (
        <PortalShell
          appRole="medecin"
          email={profile.email}
          title="Mes disponibilités"
          eyebrow="AGENDA"
          activeHref="/espace/medecin/disponibilites"
          hideNavigation
          narrow
          className="doctor-availability-shell"
        >
          <Link className="doctor-return-link" href="/espace/medecin">
            <ArrowLeft size={16} aria-hidden="true" />
            Retour
          </Link>
          <header className="doctor-page-heading">
            <p className="portal-eyebrow">AGENDA</p>
            <h1>Mes disponibilités</h1>
            <p className="portal-muted">
              Définissez les plages horaires où les aidants peuvent vous booker.
              Chaque RDV dure 60 minutes. Toutes les heures sont en heure Dakar
              (UTC+0).
            </p>
          </header>
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          {success && <output className="portal-success">{success}</output>}
          <section className="portal-card pad doctor-availability-card">
            <header className="doctor-availability-card-heading">
              <Clock3 size={19} aria-hidden="true" />
              <h2>Calendrier hebdomadaire récurrent</h2>
            </header>
            <p className="portal-muted doctor-availability-card-description">
              Ajoutez vos plages disponibles pour chaque jour. Laissez les
              champs vides pour ne rien ouvrir ce jour-là.
            </p>
            {loading ? (
              <p className="portal-muted">Chargement…</p>
            ) : (
              weekdays.map((day, weekday) => {
                const dayRows = rowsByWeekday[weekday] ?? [];
                return (
                  <div className="doctor-availability-day" key={day}>
                    <h3>{day}</h3>
                    <div className="doctor-availability-ranges">
                      {dayRows.map((row, index) => (
                        <div
                          className="doctor-availability-range"
                          key={row.key}
                        >
                          <TimePicker
                            ariaLabel={`${day} — heure de début`}
                            value={row.start}
                            disabled={saving}
                            onChange={(value) =>
                              setRowsByWeekday((current) => ({
                                ...current,
                                [weekday]: (current[weekday] ?? []).map(
                                  (item) =>
                                    item.key === row.key
                                      ? { ...item, start: value }
                                      : item,
                                ),
                              }))
                            }
                          />
                          <span className="doctor-availability-dash">—</span>
                          <TimePicker
                            ariaLabel={`${day} — heure de fin`}
                            value={row.end}
                            disabled={saving}
                            onChange={(value) =>
                              setRowsByWeekday((current) => ({
                                ...current,
                                [weekday]: (current[weekday] ?? []).map(
                                  (item) =>
                                    item.key === row.key
                                      ? { ...item, end: value }
                                      : item,
                                ),
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="doctor-remove-range"
                            aria-label={`Supprimer la plage ${index + 1} du ${day}`}
                            disabled={saving}
                            onClick={() => removeRow(weekday, row.key)}
                          >
                            <X size={18} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="doctor-add-range"
                      disabled={saving}
                      onClick={() => addRow(weekday)}
                    >
                      + Ajouter une plage
                    </button>
                  </div>
                );
              })
            )}
          </section>
          <div className="doctor-availability-save-row">
            <button
              type="button"
              className="portal-button primary doctor-save-availability"
              disabled={loading || saving}
              onClick={() => void saveAvailability()}
            >
              <Save size={20} aria-hidden="true" />
              {saving ? "Enregistrement…" : "Enregistrer mes disponibilités"}
            </button>
          </div>
        </PortalShell>
      )}
    </PortalAccess>
  );
}

function TimePicker({
  ariaLabel,
  value,
  disabled,
  onChange,
}: {
  ariaLabel: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const separator = value.indexOf(":");
  const hour = separator >= 0 ? value.slice(0, separator) : "";
  const minute = separator >= 0 ? value.slice(separator + 1) : "";

  return (
    <fieldset className="doctor-time-picker" aria-label={ariaLabel}>
      <legend className="sr-only">{ariaLabel}</legend>
      <select
        aria-label={`${ariaLabel} — heure`}
        value={hour}
        disabled={disabled}
        onChange={(event) =>
          onChange(updateTimePart(value, "hour", event.target.value))
        }
      >
        <option value="">HH</option>
        {hours.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <span aria-hidden="true">:</span>
      <select
        aria-label={`${ariaLabel} — minutes`}
        value={minute}
        disabled={disabled}
        onChange={(event) =>
          onChange(updateTimePart(value, "minute", event.target.value))
        }
      >
        <option value="">MM</option>
        {minutes.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </fieldset>
  );
}
