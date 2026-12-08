=== Basically Locals — Stable Sitemaps ===
Contributors: Josh Barrett
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPL-2.0-or-later

Adds a unique post-ID tie-breaker to the affected Yoast sitemap pagination query.
Works only on sitemap requests, retains Yoast's inclusion/noindex rules, and
leaves already-fixed SQL unchanged. No external calls, settings, or content edits.

Upstream issue: https://github.com/Yoast/wordpress-seo/issues/23658

Rollback: deactivate this plugin. The optional Yoast cache is invalidated on
activation/deactivation. No content dates or data are rewritten.
