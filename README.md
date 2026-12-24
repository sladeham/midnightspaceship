# Midnight Spaceship

The blog at midnightspaceship.com. Free hosting on GitHub Pages; you write posts in Pages CMS.

## Writing a post

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open this repository, then **Log entries → Add an entry**.
3. Fill in the title, date and text, then **Save**.

The site rebuilds itself and the post is live in about a minute.

## Where things are

- `src/log/` – every log entry, one file each
- `src/about.md` – the About page
- `src/_data/site.json` – site name, tagline, links
- `src/assets/css/style.css` – the look
- `src/index.njk` – the homepage (viewport, instrument strip, log list)

## Search engines

- Every page has its own title, a search summary, share-card tags and structured data (BlogPosting / Blog / Person) so Google reads this as Slade Ham's blog.
- A post's search summary is its opening lines, unless you fill in "Search summary" in the editor.
- Topics (Zeitgeist, Philosophy, Musings) each get a page at /topics/…/. Pick them per post in the editor; edit the list in `src/_data/topicsList.json`.
- `/sitemap.xml` and `/robots.txt` are generated automatically.
- The share image is `src/assets/images/og-card.jpg`.
