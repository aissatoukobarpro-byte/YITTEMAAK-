"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowLeft, ChevronDown, Clock3, Save, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from "react";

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

function isCompleteTime(value: string) {
  return /^\d{2}:\d{2}$/.test(value);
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

const TIME_PICKER_ROW_HEIGHT = 36;
const TIME_PICKER_CYCLES = 5;
const TIME_PICKER_MIDDLE_CYCLE = Math.floor(TIME_PICKER_CYCLES / 2);

const hourWheelOptions = Array.from(
  { length: 24 * TIME_PICKER_CYCLES },
  (_, index) => {
    const value = index % 24;
    const label = String(value).padStart(2, "0");
    return {
      id: `${Math.floor(index / 24)}-${label}`,
      index,
      value,
      label,
    };
  },
);

const minuteWheelOptions = Array.from(
  { length: 60 * TIME_PICKER_CYCLES },
  (_, index) => {
    const value = index % 60;
    const label = String(value).padStart(2, "0");
    return {
      id: `${Math.floor(index / 60)}-${label}`,
      index,
      value,
      label,
    };
  },
);

function getCyclicTimeValue(index: number, optionCount: number) {
  return ((index % optionCount) + optionCount) % optionCount;
}

function handleTimeWheelScroll(
  wheelRef: RefObject<HTMLFieldSetElement>,
  optionCount: number,
  setValue: (value: number) => void,
  setIndex: (index: number) => void,
) {
  const wheel = wheelRef.current;
  if (!wheel) return;

  let index = Math.round(wheel.scrollTop / TIME_PICKER_ROW_HEIGHT);
  const value = getCyclicTimeValue(index, optionCount);
  if (index < optionCount || index >= optionCount * (TIME_PICKER_CYCLES - 1)) {
    index = TIME_PICKER_MIDDLE_CYCLE * optionCount + value;
    wheel.scrollTop = index * TIME_PICKER_ROW_HEIGHT;
  }

  setValue(value);
  setIndex(index);
}

function moveTimeWheel(
  event: ReactKeyboardEvent<HTMLFieldSetElement>,
  wheelRef: RefObject<HTMLFieldSetElement>,
  optionCount: number,
  setValue: (value: number) => void,
  setIndex: (index: number) => void,
) {
  const wheel = wheelRef.current;
  if (!wheel) return;

  let nextIndex = Math.round(wheel.scrollTop / TIME_PICKER_ROW_HEIGHT);

  switch (event.key) {
    case "ArrowUp":
      nextIndex -= 1;
      break;
    case "ArrowDown":
      nextIndex += 1;
      break;
    case "PageUp":
      nextIndex -= 5;
      break;
    case "PageDown":
      nextIndex += 5;
      break;
    case "Home":
      nextIndex = Math.floor(nextIndex / optionCount) * optionCount;
      break;
    case "End":
      nextIndex =
        Math.floor(nextIndex / optionCount) * optionCount + optionCount - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  const nextValue = getCyclicTimeValue(nextIndex, optionCount);
  if (
    nextIndex < optionCount ||
    nextIndex >= optionCount * (TIME_PICKER_CYCLES - 1)
  ) {
    nextIndex = TIME_PICKER_MIDDLE_CYCLE * optionCount + nextValue;
  }
  setValue(nextValue);
  setIndex(nextIndex);
  wheel.scrollTo({
    top: nextIndex * TIME_PICKER_ROW_HEIGHT,
    behavior: "smooth",
  });
  wheel
    .querySelector<HTMLButtonElement>(`[data-time-index="${nextIndex}"]`)
    ?.focus();
}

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
                            onChange={(time) =>
                              setRowsByWeekday((current) => ({
                                ...current,
                                [weekday]: (current[weekday] ?? []).map(
                                  (item) =>
                                    item.key === row.key
                                      ? { ...item, start: time }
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
                            onChange={(time) =>
                              setRowsByWeekday((current) => ({
                                ...current,
                                [weekday]: (current[weekday] ?? []).map(
                                  (item) =>
                                    item.key === row.key
                                      ? { ...item, end: time }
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
  const [isOpen, setIsOpen] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [selectedMinute, setSelectedMinute] = useState<number | null>(null);
  const [selectedHourIndex, setSelectedHourIndex] = useState<number | null>(
    null,
  );
  const [selectedMinuteIndex, setSelectedMinuteIndex] = useState<number | null>(
    null,
  );
  const pickerRef = useRef<HTMLDivElement>(null);
  const hourWheelRef = useRef<HTMLFieldSetElement>(null);
  const minuteWheelRef = useRef<HTMLFieldSetElement>(null);
  const initialSelectionRef = useRef({ hour: 9, minute: 0 });
  const pickerId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const frame = window.requestAnimationFrame(() => {
      if (hourWheelRef.current) {
        hourWheelRef.current.scrollTop =
          (TIME_PICKER_MIDDLE_CYCLE * 24 + initialSelectionRef.current.hour) *
          TIME_PICKER_ROW_HEIGHT;
      }
      if (minuteWheelRef.current) {
        minuteWheelRef.current.scrollTop =
          (TIME_PICKER_MIDDLE_CYCLE * 60 + initialSelectionRef.current.minute) *
          TIME_PICKER_ROW_HEIGHT;
      }
    });
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !pickerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function openPicker() {
    const [hourText, minuteText] = value.split(":");
    const hour = Number(hourText);
    const minute = Number(minuteText);
    const nextHour =
      Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 9;
    const nextMinute =
      Number.isInteger(minute) && minute >= 0 && minute <= 59 ? minute : 0;
    initialSelectionRef.current = { hour: nextHour, minute: nextMinute };
    setSelectedHour(nextHour);
    setSelectedMinute(nextMinute);
    setSelectedHourIndex(TIME_PICKER_MIDDLE_CYCLE * 24 + nextHour);
    setSelectedMinuteIndex(TIME_PICKER_MIDDLE_CYCLE * 60 + nextMinute);
    setIsOpen(true);
  }

  function applyTime() {
    if (selectedHour === null || selectedMinute === null) return;
    onChange(
      `${String(selectedHour).padStart(2, "0")}:${String(selectedMinute).padStart(2, "0")}`,
    );
    setIsOpen(false);
  }

  return (
    <div className="doctor-time-picker" ref={pickerRef}>
      <button
        type="button"
        className="doctor-time-trigger"
        aria-label={`${ariaLabel}: ${value || "choisir l'heure"}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={pickerId}
        disabled={disabled}
        onClick={() => (isOpen ? setIsOpen(false) : openPicker())}
      >
        <Clock3 size={17} aria-hidden="true" />
        <span>{value || "Choisir"}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {isOpen && (
        <dialog
          open
          id={pickerId}
          className="doctor-time-popover"
          aria-label={`${ariaLabel} — choisir une heure`}
        >
          <div className="doctor-time-popover-heading">
            <div>
              <span>Choisir une heure</span>
              <output aria-live="polite">
                {`${selectedHour === null ? "--" : String(selectedHour).padStart(2, "0")}:${selectedMinute === null ? "--" : String(selectedMinute).padStart(2, "0")}`}
              </output>
            </div>
            <button
              type="button"
              className="doctor-time-close"
              aria-label="Fermer le sélecteur d’heure"
              onClick={() => setIsOpen(false)}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="doctor-time-wheel">
            <fieldset
              ref={hourWheelRef}
              className="doctor-time-wheel-list"
              onScroll={() => {
                handleTimeWheelScroll(
                  hourWheelRef,
                  24,
                  setSelectedHour,
                  setSelectedHourIndex,
                );
              }}
              onKeyDown={(event) =>
                moveTimeWheel(
                  event,
                  hourWheelRef,
                  24,
                  setSelectedHour,
                  setSelectedHourIndex,
                )
              }
            >
              <legend className="sr-only">Heures</legend>
              {hourWheelOptions.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  data-time-index={option.index}
                  className="doctor-time-wheel-option"
                  aria-label={`${option.label} heures`}
                  aria-pressed={selectedHourIndex === option.index}
                  tabIndex={selectedHourIndex === option.index ? 0 : -1}
                  onClick={(event) => {
                    event.currentTarget.focus();
                    hourWheelRef.current?.scrollTo({
                      top: option.index * TIME_PICKER_ROW_HEIGHT,
                      behavior: "smooth",
                    });
                    setSelectedHour(option.value);
                    setSelectedHourIndex(option.index);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </fieldset>
            <span className="doctor-time-wheel-separator" aria-hidden="true">
              :
            </span>
            <fieldset
              ref={minuteWheelRef}
              className="doctor-time-wheel-list"
              onScroll={() => {
                handleTimeWheelScroll(
                  minuteWheelRef,
                  60,
                  setSelectedMinute,
                  setSelectedMinuteIndex,
                );
              }}
              onKeyDown={(event) =>
                moveTimeWheel(
                  event,
                  minuteWheelRef,
                  60,
                  setSelectedMinute,
                  setSelectedMinuteIndex,
                )
              }
            >
              <legend className="sr-only">Minutes</legend>
              {minuteWheelOptions.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  data-time-index={option.index}
                  className="doctor-time-wheel-option"
                  aria-label={`${option.label} minutes`}
                  aria-pressed={selectedMinuteIndex === option.index}
                  tabIndex={selectedMinuteIndex === option.index ? 0 : -1}
                  onClick={(event) => {
                    event.currentTarget.focus();
                    minuteWheelRef.current?.scrollTo({
                      top: option.index * TIME_PICKER_ROW_HEIGHT,
                      behavior: "smooth",
                    });
                    setSelectedMinute(option.value);
                    setSelectedMinuteIndex(option.index);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </fieldset>
          </div>
          <p className="doctor-time-hint">
            Faites défiler les roues, puis appliquez l’heure choisie.
          </p>
          <div className="doctor-time-actions">
            <button
              type="button"
              className="doctor-time-cancel"
              onClick={() => setIsOpen(false)}
            >
              Annuler
            </button>
            <button
              type="button"
              className="doctor-time-apply"
              onClick={applyTime}
              disabled={selectedHour === null || selectedMinute === null}
            >
              Appliquer
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
