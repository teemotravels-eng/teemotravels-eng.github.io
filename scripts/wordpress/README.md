# WordPress sitemap maintenance

The live WordPress site uses the small `bln-stable-sitemaps` plugin in this directory. Its source is kept here for maintenance; GitHub Pages does not execute it.

Yoast's affected sitemap query ordered pages only by modification time before applying LIMIT/OFFSET. Many imported pages share a timestamp, so the generated sitemap could omit or repeat different countries on successive requests. The plugin adds post ID as a unique secondary sort key, only for the affected sitemap query. It does not change article content, modification dates, inclusion rules or noindex settings.

Upstream issue: https://github.com/Yoast/wordpress-seo/issues/23658

The plugin was validated in PHP 8.3 with ten behavior checks, then activated through the WordPress plugin installer. WordPress.com object and global edge caches were cleared through Hosting > Settings > Caching. Six subsequent public sitemap responses, including the ordinary canonical URL, each contained the same 218 unique page URLs: 214 sourced country guides plus the homepage and three tools. The two explicitly unverified confirmation guides remain excluded.

If a future Yoast release includes its own secondary ID sort, this plugin leaves that query unchanged. To roll back, deactivate **Basically Locals — Stable Sitemaps** in WordPress. No content data is rewritten. After sitemap changes, clear the hosting caches and check the ordinary public sitemap address as well as fresh requests.

Release evidence is saved under `maintenance/travel-tools-2026-12-07/`. Browser checks use Chrome phone emulation, not physical iOS or Android hardware.
