<?php
/**
 * Plugin Name:       RCVDA FOI
 * Description:       Living dashboard of Freedom of Information activity across the Tees Valley authorities, via the [rcvda_foi] shortcode. KPI tiles and hand-built SVG charts — request volumes (FOI and EIR), response-time performance against the 20-working-day limit, outcomes, exemptions applied by FOIA section, and request themes — plus a searchable request index, read live from the public open-data repo over the jsDelivr CDN with automatic fallback to a bundled copy. This release covers Redcar & Cleveland. Data lives in rcvda/tees-valley-foi.
 * Version:           0.1.1
 * Author:            RCVDA
 * License:           MIT
 * Text Domain:       rcvda-foi
 * GitHub Plugin URI: rcvda/rcvda-foi
 * Primary Branch:    main
 * Release Asset:     true
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RCVDA_FOI_VER', '0.1.1' );
define( 'RCVDA_FOI_URL', plugin_dir_url( __FILE__ ) );
define( 'RCVDA_FOI_DIR', plugin_dir_path( __FILE__ ) );

function rcvda_foi_default_ref() {
	return apply_filters( 'rcvda_foi_ref', 'main' );
}

function rcvda_foi_datasets() {
	$datasets = array(
		'tees-valley' => array(
			'repo'     => 'rcvda/tees-valley-foi',
			'data'     => 'data/foi-data.json',
			'requests' => 'data/requests',
			'label'    => 'Tees Valley',
		),
	);
	return apply_filters( 'rcvda_foi_datasets', $datasets );
}

function rcvda_foi_cdn_url( $repo, $path, $ref = '' ) {
	$ref = $ref ? $ref : rcvda_foi_default_ref();
	return sprintf( 'https://cdn.jsdelivr.net/gh/%s@%s/%s', $repo, rawurlencode( $ref ), ltrim( $path, '/' ) );
}

function rcvda_foi_register_assets() {
	wp_register_style( 'rcvda-foi', RCVDA_FOI_URL . 'assets/css/foi.css', array(), RCVDA_FOI_VER );
	wp_register_script( 'rcvda-foi', RCVDA_FOI_URL . 'assets/js/foi.js', array(), RCVDA_FOI_VER, true );
}
add_action( 'init', 'rcvda_foi_register_assets' );

/**
 * [rcvda_foi data="tees-valley" source="live" ref="" title=""]
 *
 * data   — dataset slug from the registry (default "tees-valley").
 * source — "live" (default): load from the jsDelivr CDN, falling back to the
 *          bundled copy if the CDN is unreachable. "bundled": bundled copy only.
 * ref    — git branch or release tag for live data (default: filterable "main").
 * title  — heading shown in the dashboard masthead. Default none.
 */
function rcvda_foi_shortcode( $atts ) {
	$atts = shortcode_atts(
		array( 'data' => 'tees-valley', 'source' => 'live', 'ref' => '', 'title' => '' ),
		$atts,
		'rcvda_foi'
	);

	wp_enqueue_style( 'rcvda-foi' );
	wp_enqueue_script( 'rcvda-foi' );

	$datasets = rcvda_foi_datasets();
	$data     = trim( $atts['data'] );
	$set      = isset( $datasets[ $data ] ) ? $datasets[ $data ] : null;
	$source   = ( 'bundled' === strtolower( $atts['source'] ) ) ? 'bundled' : 'live';

	$bundled_data = RCVDA_FOI_URL . 'assets/data/foi-data.json';
	$bundled_reqs = RCVDA_FOI_URL . 'assets/data/requests';

	if ( $set && 'live' === $source ) {
		$src      = rcvda_foi_cdn_url( $set['repo'], $set['data'], $atts['ref'] );
		$fb       = $bundled_data;
		$reqs     = rcvda_foi_cdn_url( $set['repo'], $set['requests'], $atts['ref'] );
		$reqs_fb  = $bundled_reqs;
	} else {
		$src = $bundled_data; $fb = '';
		$reqs = $bundled_reqs; $reqs_fb = '';
	}

	$title = trim( $atts['title'] );
	if ( 'none' === strtolower( $title ) ) { $title = ''; }
	$area = ( $set && isset( $set['label'] ) ) ? $set['label'] : 'Tees Valley';

	static $n = 0; $n++;
	$id = 'rcvda-foi-' . $n;

	return sprintf(
		'<div class="rcvda-foi" id="%s" data-src="%s" data-fallback="%s" data-requests="%s" data-requests-fallback="%s" data-title="%s" data-area="%s"></div>',
		esc_attr( $id ), esc_url( $src ), esc_url( $fb ),
		esc_url( rtrim( $reqs, '/' ) ), esc_url( rtrim( $reqs_fb, '/' ) ),
		esc_attr( $title ), esc_attr( $area )
	);
}
add_shortcode( 'rcvda_foi', 'rcvda_foi_shortcode' );
