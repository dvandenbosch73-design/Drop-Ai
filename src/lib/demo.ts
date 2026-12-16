/**
 * Demo mode.
 *
 * The public pages are a sample of the interest-page technique, not a shop and
 * not a live sign-up list. With `DEMO_MODE` on:
 *  - a banner says so at the top of every public page,
 *  - the public pages ask search engines not to index them,
 *  - the interest form validates and confirms but writes nothing to SQLite,
 *    so no visitor's e-mail address is collected for a product that will not
 *    be made.
 *
 * Flip `DEMO_MODE` to false to turn the pages back into a real interest page.
 */

export const DEMO_MODE = true;

export const DEMO_BANNER =
  "Voorbeeld — dit is een demo van een toetspagina, geen winkel. Er wordt niets verkocht en je gegevens worden niet bewaard.";

export const DEMO_CONFIRMATION =
  "Zo ziet een aanmelding eruit. In een echte pagina wordt hij bewaard en zie je hem terug in je console. Dit is een demo, dus er is niets opgeslagen.";

/** Added to the head of every public route while demo mode is on. */
export const DEMO_META = [{ name: "robots", content: "noindex, nofollow" }];
