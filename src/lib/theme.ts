export type ThemePref = "system" | "light" | "dark";

export const THEME_KEY = "theme";

/** Runs in <head> before paint: resolves the saved preference (default: system). */
export const THEME_SCRIPT = `(function(){try{var p=localStorage.getItem("${THEME_KEY}");var d=p==="dark"||(p!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",d?"dark":"light");document.documentElement.setAttribute("data-theme-pref",p==="light"||p==="dark"?p:"system")}catch(e){}})()`;
