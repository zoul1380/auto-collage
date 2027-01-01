import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { reorderPhotos } from './collage';
import type { Photo } from './collage';

interface Slot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
interface Drag {
  id: string;
  pointer: number;
  photo: Photo;
  slots: Slot[];
  active: boolean;
  startX: number;
  startY: number;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  target: string | null;
  previousTime: number;
}
interface Lifted {
  photo: Photo;
  width: number;
  height: number;
  x: number;
  y: number;
}

/** Transient pointer motion stays out of React/editor history; commit only on a valid drop. */
export function usePhotoReorder(
  photos: Photo[],
  disabled: boolean,
  onSelect: (id: string) => void,
  onReorder: (source: string, target: string) => void,
) {
  const list = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const gesture = useRef<Drag | null>(null);
  const frame = useRef(0);
  const settling = useRef<Animation | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [lifted, setLifted] = useState<Lifted | null>(null);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      settling.current?.cancel();
    },
    [],
  );

  function slotAt(drag: Drag, x: number, y: number) {
    const container = list.current;
    if (!container) return null;
    const bounds = container.getBoundingClientRect();
    if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) return null;
    const localX = x - bounds.left + container.scrollLeft,
      localY = y - bounds.top + container.scrollTop;
    let nearest: Slot | null = null,
      distance = Infinity;
    for (const slot of drag.slots) {
      const d = Math.hypot(localX - slot.x - slot.width / 2, localY - slot.y - slot.height / 2);
      if (d < distance) {
        nearest = slot;
        distance = d;
      }
    }
    return nearest?.id ?? null;
  }
  function preview(drag: Drag, destination: string | null) {
    if (drag.target === destination) return;
    drag.target = destination;
    setTarget(destination);
    const ids = drag.slots.map((slot) => slot.id);
    const order = destination ? reorderPhotos(ids, drag.id, destination) : ids;
    list.current?.querySelectorAll<HTMLElement>('[data-photo-id]').forEach((card) => {
      const from = drag.slots.find((slot) => slot.id === card.dataset.photoId);
      const to = drag.slots[order.indexOf(card.dataset.photoId ?? '')];
      if (from && to)
        card.style.transform = `translate3d(${to.x - from.x}px, ${to.y - from.y}px, 0)`;
    });
  }
  function tick(time: number) {
    const drag = gesture.current,
      container = list.current;
    if (!drag || !container || !drag.active) return;
    const bounds = container.getBoundingClientRect();
    const delta = Math.min(32, time - (drag.previousTime || time)) / 1000;
    const visible = {
      left: Math.max(0, bounds.left),
      right: Math.min(innerWidth, bounds.right),
      top: Math.max(0, bounds.top),
      bottom: Math.min(innerHeight, bounds.bottom),
    };
    drag.previousTime = time;
    // Continuous edge scrolling is time-based rather than dependent on pointer event frequency.
    if (
      drag.x >= visible.left - 12 &&
      drag.x <= visible.right + 12 &&
      drag.y >= visible.top - 12 &&
      drag.y <= visible.bottom + 12
    ) {
      const speed = (position: number, start: number, end: number) => {
        const zone = Math.min(36, (end - start) / 4);
        return position < start + zone
          ? -Math.min(1, (start + zone - position) / zone) * 420
          : position > end - zone
            ? Math.min(1, (position - end + zone) / zone) * 420
            : 0;
      };
      container.scrollLeft += speed(drag.x, visible.left, visible.right) * delta;
      container.scrollTop += speed(drag.y, visible.top, visible.bottom) * delta;
    }
    if (ghost.current)
      ghost.current.style.transform = `translate3d(${drag.x - drag.offsetX}px, ${drag.y - drag.offsetY}px, 0) rotate(3deg) scale(1.04)`;
    preview(drag, slotAt(drag, drag.x, drag.y));
    frame.current = requestAnimationFrame(tick);
  }
  function begin(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0 || disabled || gesture.current || !list.current) return;
    const photo = photos.find((item) => item.id === id);
    if (!photo) return;
    const container = list.current;
    const bounds = container.getBoundingClientRect();
    const slots = Array.from(container.querySelectorAll<HTMLElement>('[data-photo-id]')).map(
      (card) => {
        // A previous settle animation may still be running. Snapshot stable layout coordinates.
        const cardBounds = card.getBoundingClientRect();
        const transform = getComputedStyle(card).transform;
        const translation =
          transform === 'none' ? { m41: 0, m42: 0 } : new DOMMatrixReadOnly(transform);
        return {
          id: card.dataset.photoId ?? '',
          x: cardBounds.left - bounds.left + container.scrollLeft - translation.m41,
          y: cardBounds.top - bounds.top + container.scrollTop - translation.m42,
          width: cardBounds.width,
          height: cardBounds.height,
        };
      },
    );
    const slot = slots.find((item) => item.id === id);
    if (!slot) return;
    const left = bounds.left + slot.x - list.current.scrollLeft,
      top = bounds.top + slot.y - list.current.scrollTop;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    settling.current?.cancel();
    settling.current = null;
    setLifted(null);
    gesture.current = {
      id,
      pointer: event.pointerId,
      photo,
      slots,
      active: false,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      offsetX: event.clientX - left,
      offsetY: event.clientY - top,
      target: null,
      previousTime: 0,
    };
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.active && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) >= 6) {
      drag.active = true;
      setSource(drag.id);
      const slot = drag.slots.find((item) => item.id === drag.id);
      if (!slot) return;
      setLifted({
        photo: drag.photo,
        width: slot.width,
        height: slot.height,
        x: drag.x - drag.offsetX,
        y: drag.y - drag.offsetY,
      });
      frame.current = requestAnimationFrame(tick);
    }
  }
  function finish(commit: boolean, event?: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (!drag || (event && event.pointerId !== drag.pointer)) return;
    gesture.current = null;
    cancelAnimationFrame(frame.current);
    const destination =
      commit && drag.active
        ? slotAt(drag, event?.clientX ?? drag.x, event?.clientY ?? drag.y)
        : null;
    const bounds = list.current?.getBoundingClientRect();
    const slot = drag.slots.find((item) => item.id === (destination ?? drag.id));
    if (
      ghost.current &&
      bounds &&
      slot &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const animation = ghost.current.animate(
        [
          { transform: ghost.current.style.transform, opacity: 1 },
          {
            transform: `translate3d(${bounds.left + slot.x - (list.current?.scrollLeft ?? 0)}px, ${bounds.top + slot.y - (list.current?.scrollTop ?? 0)}px, 0) rotate(0deg) scale(1)`,
            opacity: 0,
          },
        ],
        { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' },
      );
      settling.current = animation;
      void animation.finished.then(
        () => {
          if (settling.current === animation) {
            settling.current = null;
            setLifted(null);
          }
        },
        () => {},
      );
    } else setLifted(null);
    list.current?.querySelectorAll<HTMLElement>('[data-photo-id]').forEach((card) => {
      // On commit the DOM moves into the previewed slots in the same paint, with no return jump.
      if (destination) card.style.transition = 'none';
      card.style.removeProperty('transform');
      if (destination)
        requestAnimationFrame(() =>
          requestAnimationFrame(() => card.style.removeProperty('transition')),
        );
    });
    setSource(null);
    setTarget(null);
    // Opening the framing panel during a drag would move the tray on narrow screens.
    if (commit && !drag.active) onSelect(drag.id);
    if (destination && destination !== drag.id) onReorder(drag.id, destination);
  }
  return {
    list,
    ghost,
    source,
    target,
    lifted,
    begin,
    move,
    end: (event: PointerEvent<HTMLButtonElement>) => finish(true, event),
    cancel: (event?: PointerEvent<HTMLButtonElement>) => finish(false, event),
  };
}
