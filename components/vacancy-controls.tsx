"use client";

import { BedDouble, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { demoRooms } from "../lib/mock-data";

export function VacancyControls() {
  const [rooms, setRooms] = useState(demoRooms);
  const total = rooms.reduce((beds, room) => beds + room.available, 0);

  function adjust(id: string, change: number) {
    setRooms((previous) => previous.map((room) => {
      if (room.id !== id) return room;
      return { ...room, available: Math.min(room.capacity, Math.max(0, room.available + change)) };
    }));
  }

  return (
    <section className="panel section-panel" aria-labelledby="rooms-title">
      <h2 id="rooms-title" className="flex items-center gap-2"><BedDouble size={21} aria-hidden="true" /> Rooms and beds</h2>
      <p className="muted mt-1 text-sm" role="status">{total} {total === 1 ? "bed" : "beds"} available across {rooms.length} rooms</p>
      <ul className="rooms-list">
        {rooms.map((room) => (
          <li className="room-row" key={room.id}>
            <div>
              <strong>Room {room.id}</strong>
              <p className="muted text-sm">{room.available} of {room.capacity} beds available</p>
            </div>
            <div className="flex gap-2">
              <button className="button button-outline step-button" type="button" aria-label={`Decrease vacancy in Room ${room.id}`} disabled={room.available === 0} onClick={() => adjust(room.id, -1)}><Minus size={18} aria-hidden="true" /></button>
              <button className="button button-outline step-button" type="button" aria-label={`Increase vacancy in Room ${room.id}`} disabled={room.available === room.capacity} onClick={() => adjust(room.id, 1)}><Plus size={18} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
      <p className="muted mt-3 text-sm">Demo changes reset on reload.</p>
    </section>
  );
}
