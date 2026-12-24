export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    // Keeps the old WordPress.com addresses working: /2024/09/22/slug/
    permalink: (data) => {
      if (!data.page || !data.page.date) return false;
      const d = new Date(data.page.date);
      const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
      const g = (t) => p.find((x) => x.type === t).value;
      return `/${g("year")}/${g("month")}/${g("day")}/${data.page.fileSlug}/`;
    },
  },
};
