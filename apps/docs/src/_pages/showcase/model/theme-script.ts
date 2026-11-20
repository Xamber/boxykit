// Apart from the hook, so the server layout can import it.

/** Where a pick of light or dark is kept for the next visit. */
export const THEME_KEY = "boxykit-theme";

/** Runs in the head before the page paints: puts a kept pick on <html>, so a dark pick doesn't flash light. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-boxy-theme",t)}catch(e){}`;
