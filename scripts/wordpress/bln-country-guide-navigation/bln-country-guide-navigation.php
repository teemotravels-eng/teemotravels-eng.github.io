<?php
/**
 * Plugin Name: Basically Locals — Country Guide Navigation
 * Description: Replaces obsolete route-planner links on the existing dog-country guides with the country directory.
 * Version: 1.0.0
 * Author: Josh Barrett
 * License: GPL-2.0-or-later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
function bln_country_guide_navigation( $content ) {
    if ( ! is_string( $content ) || strpos( $content, 'tt-country-main' ) === false ) { return $content; }
    // Keep all government requirements and sources. Only change links to the retired route form.
    $pattern = '~<a\b[^>]*href="(?:https://basicallylocalsnow\.com)?/dog-travel/\?(?:from|to)=[^"]*"[^>]*>[\s\S]*?</a>~i';
    $result = preg_replace( $pattern, '<a href="/dog-travel/">Browse country guides</a>', $content );
    return is_string( $result ) ? $result : $content;
}
add_filter( 'the_content', 'bln_country_guide_navigation', 19 );
