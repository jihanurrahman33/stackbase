export const THEME_KEY = "stackbase-theme";
export type ThemeChoice = "light" | "dark" | "system";

/** Runs before first paint so the page never flashes the wrong theme. */
export const themeScript = `(()=>{try{var c=localStorage.getItem("${THEME_KEY}");var d=c==="dark"||(c!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"}catch(e){}})()`;
