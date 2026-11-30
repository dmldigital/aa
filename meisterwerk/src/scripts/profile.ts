import { initReveal } from './reveal';

/*
 * Teammitglieder-Seite: Kopfbereich, Lebensmotto und Texte stehen sofort (keine Textanimationen, Wunsch des Inhabers).
 * Nur Blöcke mit Bild steigen beim Scrollen auf (initReveal, Übergänge in global.css).
 */
export function initProfile() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  initReveal();
}
