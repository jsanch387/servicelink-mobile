import { useSyncExternalStore } from 'react';

/** Plans created in this session so the hub and detail screens can be reviewed before the API is connected. */
let previews = [];
const listeners = new Set();

function emit(next) {
  previews = next;
  listeners.forEach((listener) => listener());
}

export function isLocalPlanPreview(id) {
  return String(id ?? '').startsWith('local-plan-');
}

export function getLocalPlanPreviews() {
  return previews;
}

export function subscribeLocalPlanPreviews(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * @param {object} plan
 */
export function saveLocalPlanPreview(plan) {
  const id = String(plan?.id ?? '').trim();
  if (!id) return;
  const index = previews.findIndex((row) => row.id === id);
  emit(index === -1 ? [plan, ...previews] : previews.map((row) => (row.id === id ? plan : row)));
}

/**
 * @param {string} id
 */
export function removeLocalPlanPreview(id) {
  const next = previews.filter((row) => row.id !== id);
  if (next.length !== previews.length) emit(next);
}

export function useLocalPlanPreviews() {
  return useSyncExternalStore(
    subscribeLocalPlanPreviews,
    getLocalPlanPreviews,
    getLocalPlanPreviews,
  );
}
