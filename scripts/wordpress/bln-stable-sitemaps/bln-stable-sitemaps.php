<?php
/**
 * Plugin Name: Basically Locals — Stable Sitemaps
 * Description: Keeps Yoast sitemap pagination consistent when pages share a modification time.
 * Version: 1.0.0
 * Author: Josh Barrett
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Add a unique tie-breaker to Yoast's existing sitemap query.
 *
 * Deliberately limited to sitemap requests and the affected LIMIT/OFFSET query.
 * Existing fixed queries are unchanged. No content or modification dates change.
 * Upstream report: https://github.com/Yoast/wordpress-seo/issues/23658
 */
function bln_stable_sitemap_order( $query ) {
	if ( ! is_string( $query ) || ! defined( 'WPSEO_VERSION' ) ) {
		return $query;
	}
	if ( ! isset( $GLOBALS['wp_query'] ) || empty( $GLOBALS['wp_query']->query_vars['sitemap'] ) ) {
		return $query;
	}
	if ( ! isset( $GLOBALS['wpdb']->posts ) ) {
		return $query;
	}

	$table   = $GLOBALS['wpdb']->posts;
	$pattern = '~(\bORDER\s+BY\s+`?' . preg_quote( $table, '~' ) . '`?\.`?post_modified`?\s+ASC)(?=\s+LIMIT\s+\d+\s+OFFSET\s+\d+)~i';
	$patched = preg_replace( $pattern, '$1, ' . $table . '.ID ASC', $query, 1 );

	return is_string( $patched ) ? $patched : $query;
}
add_filter( 'query', 'bln_stable_sitemap_order', 99 );

/** Clear Yoast's optional sitemap cache on activation or deactivation. */
function bln_stable_sitemap_clear_cache() {
	if ( class_exists( 'WPSEO_Sitemaps_Cache' ) && is_callable( array( 'WPSEO_Sitemaps_Cache', 'clear' ) ) ) {
		WPSEO_Sitemaps_Cache::clear();
	}
}
register_activation_hook( __FILE__, 'bln_stable_sitemap_clear_cache' );
register_deactivation_hook( __FILE__, 'bln_stable_sitemap_clear_cache' );
