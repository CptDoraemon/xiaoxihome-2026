// First-screen actions: "Explore My City" hides the intro so the 3D scene can be used with nothing
// on top; "Exit" (or scrolling away from the scene) brings it back.
// "Explore My Work" is a plain link to #experience, so it needs no JS.
export function initHero() {
  const hero = document.querySelector('.hero');
  const exploreBtn = hero?.querySelector('[data-explore-city]');
  const backBtn = hero?.querySelector('[data-show-intro]');
  if (!hero || !exploreBtn || !backBtn) return;

  const text = hero.querySelector('.hero__text');

  const setExploring = (on, { focus = true } = {}) => {
    if (on) hero.scrollIntoView({ block: 'start', behavior: 'instant' });
    hero.classList.toggle('is-exploring', on);
    backBtn.hidden = !on;
    hero.dispatchEvent(new Event('citymodechange'));
    // Hidden intro: take it out of the tab order and the accessibility tree too.
    text?.toggleAttribute('inert', on);
    if (focus) (on ? hero.querySelector('.isles .exit') ?? backBtn : exploreBtn).focus({ preventScroll: true });
  };

  exploreBtn.addEventListener('click', () => setExploring(true));
  backBtn.addEventListener('click', () => setExploring(false));

  // Leaving the first screen resets it, so the intro is there when the visitor comes back up.
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && hero.classList.contains('is-exploring')) setExploring(false, { focus: false });
  }).observe(hero);
}
