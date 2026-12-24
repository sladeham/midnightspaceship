import { feedPlugin } from "@11ty/eleventy-plugin-rss";

const TZ = "America/Chicago";
const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

function parts(d) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date(d));
  const get = (t) => p.find((x) => x.type === t).value;
  return { y: get("year"), m: get("month"), d: get("day") };
}

// Stardate, Kelvin-film style: year . day of year . tenth of the day (Houston time)
// 24 Dec 2026, 10:00  ->  26.358.4
export function stardate(d) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(d));
  const g = (t) => +p.find((x) => x.type === t).value;
  const doy = Math.round((Date.UTC(g("year"), g("month") - 1, g("day")) - Date.UTC(g("year"), 0, 0)) / 86400000);
  const tenth = Math.floor((g("hour") * 60 + g("minute")) / 144);
  return `${String(g("year") % 100).padStart(2, "0")}.${String(doy).padStart(3, "0")}.${tenth}`;
}

export default function (eleventyConfig) {
  eleventyConfig.addFilter("stardate", stardate);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });

  eleventyConfig.addCollection("log", (api) =>
    api.getFilteredByGlob("src/log/*.md").sort((a, b) => a.date - b.date)
  );

  // 22 SEP 2024
  eleventyConfig.addFilter("shipDate", (d) => {
    const { y, m, d: dd } = parts(d);
    return `${dd} ${MONTHS[+m - 1]} ${y}`;
  });
  // 22.09.2024
  eleventyConfig.addFilter("dotDate", (d) => {
    const { y, m, d: dd } = parts(d);
    return `${dd}.${m}.${y}`;
  });
  // JSON for <script type="application/ld+json">, safe inside HTML
  eleventyConfig.addFilter("jsonld", (obj) => JSON.stringify(obj).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("blogPostRefs", (posts, base) => (posts || []).map((p) => ({ "@type": "BlogPosting", headline: p.data.title, url: base + p.url, datePublished: new Date(p.date).toISOString() })));
  eleventyConfig.addFilter("wordCount", (html) => String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length);
  eleventyConfig.addFilter("withTopic", (posts, name) => (posts || []).filter((p) => (p.data.topics || []).includes(name)));
  eleventyConfig.addFilter("topicSlug", (name, topics) => ((topics || []).find((t) => t.name === name) || {}).slug);
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("year", (d) => parts(d).y);
  eleventyConfig.addFilter("month", (d) => parts(d).m);
  eleventyConfig.addFilter("day", (d) => parts(d).d);

  // Entry number (1-based, oldest first), zero-padded to 3
  eleventyConfig.addFilter("entryNo", (url, coll) => {
    const i = (coll || []).findIndex((p) => p.url === url);
    return i < 0 ? "" : String(i + 1).padStart(3, "0");
  });
  eleventyConfig.addFilter("pad3", (n) => String(n).padStart(3, "0"));

  eleventyConfig.addFilter("readMins", (html) => {
    const words = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 230));
  });

  eleventyConfig.addFilter("excerpt", (html, n = 34) => {
    const text = String(html || "")
      .replace(/<(h\d)[^>]*>.*?<\/\1>/gis, " ")
      .replace(/<\/(p|li|h\d|blockquote|div)>|<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const words = text.split(" ");
    return words.length > n ? words.slice(0, n).join(" ") + "…" : text;
  });

  eleventyConfig.addFilter("daysSince", (d) =>
    Math.floor((Date.now() - new Date(d).getTime()) / 86400000)
  );

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "log", limit: 20 },
    metadata: {
      language: "en",
      title: "Midnight Spaceship",
      subtitle: "floating in a most peculiar way",
      base: "https://midnightspaceship.com/",
      author: { name: "Slade Ham" },
    },
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
