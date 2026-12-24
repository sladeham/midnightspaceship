// A search summary for Markdown pages (posts, About) taken from their own text,
// used when a page has no "description" of its own.
export default {
  autoDescription: (data) => {
    const src = data.page && data.page.rawInput;
    if (!src || !String(data.page.inputPath).endsWith(".md")) return "";
    const text = String(src)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")      // images
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")      // links -> text
      .replace(/^#+\s.*$/gm, " ")                     // headings
      .replace(/^\s*([-*+]|\d+\.)\s+/gm, " ")    // list markers
      .replace(/^\s*>\s?/gm, " ")                    // quotes
      .replace(/[*_`~]+/g, "")                        // emphasis marks
      .replace(/\s+/g, " ")
      .trim();
    if (text.length <= 155) return text;
    const cut = text.slice(0, 155);
    return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.!?]$/, "") + "…";
  },
};
