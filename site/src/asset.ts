/**
 * Resolve a file in /public against the deploy base, so the build works from any sub-folder.
 * Returns an absolute URL: CSS url() values passed through custom properties would otherwise
 * resolve relative to the stylesheet's folder instead of the page.
 */
export const asset = (path: string) => new URL(import.meta.env.BASE_URL + path.replace(/^\//, ""), document.baseURI).href;
