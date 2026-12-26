// Motion preferences and the "small screen" query shared by the animated modules.

/** "Reduce motion" in the system settings: animations are skipped when it is on. */
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
export const calm = (): boolean => reduceMotion.matches;

/** Phones and touch screens get a lighter scene. Keep in sync with the same query in styles/features/scenery.css. */
export const SMALL_SCREEN = "(max-width: 700px), (pointer: coarse)";
export const isSmallScreen = (): boolean => matchMedia(SMALL_SCREEN).matches;
