"use client";

import { useState, type FormEvent } from "react";
import { hours, services, whatsappUrl } from "@/lib/business";

const openDays = hours.flatMap((h) => h.days);

export function BookingForm() {
  const [collect, setCollect] = useState(true);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const lines = [
      `Hi, I'm ${get("name")}. I'd like to book ${collect ? "a collection" : "a drop-off"}.`,
      `Service: ${get("service")}`,
      `Day: ${get("day")}`,
      collect && `Collect from: ${get("address")}`,
      get("notes") && `Notes: ${get("notes")}`,
    ].filter(Boolean);
    window.location.href = whatsappUrl(lines.join("\n"));
  }

  return (
    <form className="form" onSubmit={submit}>
      <fieldset>
        <legend>How will we get your laundry?</legend>
        <label className="choice">
          <input type="radio" name="method" checked={collect} onChange={() => setCollect(true)} /> Collect it from me
        </label>
        <label className="choice">
          <input type="radio" name="method" checked={!collect} onChange={() => setCollect(false)} /> I&apos;ll drop it off
        </label>
      </fieldset>
      <label>Your name<input name="name" autoComplete="name" required /></label>
      {collect && (
        <label>Collection address<input name="address" autoComplete="street-address" required /></label>
      )}
      <div className="form-row">
        <label>Service
          <select name="service">{services.map((s) => <option key={s.name}>{s.name}</option>)}</select>
        </label>
        <label>Day
          <select name="day">{openDays.map((d) => <option key={d}>{d}</option>)}</select>
        </label>
      </div>
      <label>Anything we should know? (optional)<textarea name="notes" rows={3} /></label>
      <button className="button" type="submit">Continue on WhatsApp</button>
      <p className="hint">This opens WhatsApp with your booking typed out. Nothing is sent until you press send.</p>
    </form>
  );
}
