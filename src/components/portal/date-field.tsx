"use client";

import { useEffect, useRef, useState } from "react";

const MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

type DateFieldProps = {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  notAfterToday?: boolean;
  hint?: string;
};

export function DateField({
  id,
  name,
  label,
  required = false,
  notAfterToday = false,
  hint,
}: DateFieldProps) {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const yearInputRef = useRef<HTMLInputElement>(null);
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const maximumYear = notAfterToday ? currentYear : 9999;
  const validYear =
    /^\d{4}$/.test(year) && Number(year) >= 1900 && Number(year) <= maximumYear;
  const daysInMonth =
    validYear && month
      ? new Date(Number(year), Number(month), 0).getDate()
      : 31;
  const maximumDay =
    notAfterToday &&
    Number(year) === currentYear &&
    Number(month) === currentMonth
      ? Math.min(daysInMonth, today.getDate())
      : daysInMonth;
  const value =
    validYear && month && day
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : "";

  useEffect(() => {
    let validationMessage = "";
    if (year && !validYear) {
      validationMessage = `Saisissez une année entre 1900 et ${maximumYear}.`;
    } else if ((year || month || day) && !(validYear && month && day)) {
      validationMessage =
        "Complétez l’année, le mois et le jour, ou effacez la date.";
    }
    yearInputRef.current?.setCustomValidity(validationMessage);
  }, [day, maximumYear, month, validYear, year]);

  return (
    <div className="portal-field portal-date-field">
      <label htmlFor={`${id}-year`}>
        {label}
        {required ? " *" : ""}
      </label>
      <div className="portal-date-controls">
        <input
          ref={yearInputRef}
          id={`${id}-year`}
          type="text"
          inputMode="numeric"
          maxLength={4}
          placeholder="Année"
          value={year}
          required={required}
          aria-label={`${label} — année`}
          onChange={(event) => {
            setYear(event.target.value.replace(/\D/g, "").slice(0, 4));
            setMonth("");
            setDay("");
          }}
        />
        <select
          value={month}
          disabled={!validYear}
          required={required}
          aria-label={`${label} — mois`}
          onChange={(event) => {
            setMonth(event.target.value);
            setDay("");
          }}
        >
          <option value="">Mois</option>
          {MONTHS.map((monthName, index) => (
            <option
              key={monthName}
              value={index + 1}
              disabled={
                notAfterToday &&
                Number(year) === currentYear &&
                index + 1 > currentMonth
              }
            >
              {monthName}
            </option>
          ))}
        </select>
        <select
          value={day}
          disabled={!validYear || !month}
          required={required}
          aria-label={`${label} — jour`}
          onChange={(event) => setDay(event.target.value)}
        >
          <option value="">Jour</option>
          {Array.from({ length: maximumDay }, (_, index) => index + 1).map(
            (dateDay) => (
              <option key={dateDay} value={dateDay}>
                {dateDay}
              </option>
            ),
          )}
        </select>
        {(year || month || day) && !required && (
          <button
            type="button"
            className="portal-date-clear"
            aria-label={`Effacer ${label.toLowerCase()}`}
            onClick={() => {
              setYear("");
              setMonth("");
              setDay("");
              yearInputRef.current?.focus();
            }}
          >
            Effacer
          </button>
        )}
      </div>
      <input type="hidden" name={name} value={value} />
      {hint && <small className="portal-date-hint">{hint}</small>}
    </div>
  );
}
