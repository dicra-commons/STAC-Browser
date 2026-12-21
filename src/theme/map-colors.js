// Brand colours for the OpenLayers map graphics.
//
// OpenLayers styles are built in JS, so they cannot read the SCSS tokens.
// These must be kept in step with `$primary` in ./variables.scss by hand -
// they were previously three separate literals across MapView.vue and
// maps/MapMixin.js, which is how they drifted from the palette.
//
// Contrast note: these are map graphics, not text, so the WCAG text contrast
// floor does not apply; they only need to read against the basemap.

/** Matches $primary in variables.scss. */
export const BRAND = '#A35D39';

/** Selection highlight - the brand colour at full strength. */
export const SELECT_STROKE = BRAND;

/** Item/asset bounding boxes - a darker, more saturated brand tone. */
export const BOUNDS_STROKE = '#8A4A2C';
export const BOUNDS_FILL = 'rgba(163, 93, 57, 0.15)';
