import { gsap } from './motion';

/*
 * Zeitleisten-Szenen, gemeinsam für „Über uns“ (/studio/) und die Teammitglieder-Seiten.
 *
 * Desktop (initTimelineDesktop, Szene `[data-tl-scene]`): Alles steht sofort, die Hover-Effekte gelten gleich
 * (Klasse `is-ready`, Regeln in global.css).
 *
 * Handy und Tablet (initTimelinePin, Sektion `[data-tlm]`): Pin und Scroll. Der Strahl wie am Desktop läuft mit dem Scrollen von
 * rechts nach links durch, die Station in der Mitte ist hell und größer, die Linie füllt sich. Reduzierte Bewegung: wischen statt Pin.
 */

export function initTimelineDesktop() {
  // Fotos, Meilensteine und Texte stehen sofort (keine Textanimationen, Wunsch des Inhabers); die Hover-Effekte gelten gleich
  document.querySelectorAll<HTMLElement>('[data-tl-scene]').forEach((scene) => {
    scene.querySelectorAll('[data-tl-pending]').forEach((el) => el.removeAttribute('data-tl-pending'));
    scene.classList.add('is-ready');
  });
}

export function initTimelinePin() {
  document.querySelectorAll<HTMLElement>('[data-tlm]').forEach((sec) => {
    const stage = sec.querySelector<HTMLElement>('[data-tlm-stage]');
    const track = sec.querySelector<HTMLElement>('[data-tlm-track]');
    const fill = sec.querySelector<HTMLElement>('[data-tlm-fill]');
    const items = [...sec.querySelectorAll<HTMLElement>('[data-tlm-item]')];
    if (!stage || !track || items.length < 2) return;
    const n = items.length;
    const ticks = items.map((it) => it.querySelector<HTMLElement>('[data-tlm-tick]')!);
    const bodies = items.map((it) => [...it.querySelectorAll<HTMLElement>('[data-tlm-date], [data-tlm-text]')]);
    const mm = gsap.matchMedia();

    // Pin und Scroll: Die Sektion bleibt stehen, der Strahl läuft von rechts nach links durch. Station in der Mitte hell und groß,
    // die übrigen treten zurück. Reduzierte Bewegung oder sehr flache Fenster: kein Pin, der Strahl lässt sich wischen (CSS).
    mm.add('(max-width: 1024.98px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)', () => {
      const travel = () => (n - 1) * items[0].getBoundingClientRect().width;
      const focus = (p: number) => {
        const pos = p * (n - 1);
        items.forEach((it, i) => {
          const w = Math.max(0, 1 - Math.abs(i - pos));
          const e = w * w * (3 - 2 * w); // weich ein und aus
          gsap.set(it, { opacity: 0.18 + 0.82 * e });
          gsap.set(ticks[i], { scaleY: 1 + 0.9 * e });
          gsap.set(bodies[i], { scale: 0.92 + 0.08 * e });
        });
        if (fill) gsap.set(fill, { scaleX: p });
      };
      focus(0);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.round(travel() * 1.15)}`,
          pin: stage,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 4, // nach den Pins weiter oben messen
        },
        onUpdate: () => {
          const t = travel();
          focus(t ? Math.min(1, Math.max(0, -(gsap.getProperty(track, 'x') as number) / t)) : 0);
        },
      });
      tl.to(track, { x: () => -travel(), duration: 1 }, 0);
      tl.to({}, { duration: 0.15 }, 1); // die letzte Station bleibt einen Moment mittig stehen

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        gsap.set([track, fill, ...items, ...ticks, ...bodies.flat()], { clearProps: 'transform,opacity' });
      };
    });
  });
}
