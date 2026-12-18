import { useEffect, useState } from "react";
import { useUnsaved } from "./unsaved";

const button = "h-11 w-11 rounded border border-line bg-white text-lg font-bold hover:bg-cream-100 disabled:opacity-40";

export const rowClass = (dragging) => `flex flex-wrap items-center gap-4 rounded-2xl bg-white p-6 shadow-card ${dragging ? "opacity-50" : ""}`;

// Keeps an unsaved order for a list: drag rows, or use the up and down buttons (phones and keyboards).
export default function useReorder(items) {
  const [order, setOrder] = useState(items);
  const [dragging, setDragging] = useState(null);
  // New content keeps the unsaved order: rows are refreshed, removed or added at the end.
  useEffect(() => setOrder((current) => {
    const fresh = new Map(items.map((item) => [item.id, item]));
    const kept = current.filter((item) => fresh.has(item.id)).map((item) => fresh.get(item.id));
    return [...kept, ...items.filter((item) => !current.some((old) => old.id === item.id))];
  }), [items]);
  const dirty = order.length === items.length && order.some((item, i) => item.id !== items[i].id);
  useUnsaved(dirty);

  function move(from, to) {
    if (from < 0 || to < 0 || to >= order.length || from === to) return;
    const next = [...order];
    next.splice(to, 0, ...next.splice(from, 1));
    setOrder(next);
  }

  const indexOf = (id) => order.findIndex((item) => item.id === id);
  const dragProps = (id) => ({
    draggable: true,
    onDragStart: () => setDragging(id),
    onDragOver: (event) => event.preventDefault(),
    onDrop: () => { move(indexOf(dragging), indexOf(id)); setDragging(null); },
    onDragEnd: () => setDragging(null),
  });

  function moveButtons(id, name) {
    const index = indexOf(id);
    const click = (to) => (event) => {
      const clicked = event.currentTarget;
      move(index, to);
      requestAnimationFrame(() => clicked.focus()); // moving the row can drop the focus
    };
    return (
      <div className="flex gap-2">
        <button type="button" className={button} disabled={index === 0} onClick={click(index - 1)} aria-label={`Move ${name} up`}>↑</button>
        <button type="button" className={button} disabled={index === order.length - 1} onClick={click(index + 1)} aria-label={`Move ${name} down`}>↓</button>
      </div>
    );
  }

  return { order, dirty, discard: () => setOrder(items), dragging, dragProps, moveButtons };
}
