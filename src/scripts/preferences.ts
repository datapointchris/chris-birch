/* Theme and font preferences. Each theme is a [data-theme] rule in
 * global.css. Each font's [data-font] rule is built from its entry in
 * fonts by BaseHead.astro. Applying either sets an attribute on <html>.
 * The is:inline script in BaseHead.astro applies the stored choice
 * before first paint. It cannot import, so BaseHead.astro passes it
 * STORAGE_KEY_* and the ids in themes and fonts through define:vars. */

export interface ThemeDefinition {
	id: string;
	name: string;
	type: 'color' | 'named';
	swatch: string;
}

export interface FontDefinition {
	id: string;
	name: string;
	/* The CSS font-family value. A self-hosted font's @font-face in
	 * global.css declares the first name in it. */
	family: string;
	category: 'monospace' | 'sans-serif';
	/* The stylesheet that declares a hosted font's faces. A self-hosted
	 * font has none. */
	stylesheet?: string;
	/* The font a visitor sees before choosing one. Exactly one entry sets it. */
	default?: true;
}

export const STORAGE_KEY_THEME = 'chris-birch:theme';
export const STORAGE_KEY_FONT = 'chris-birch:font';

export const themes: ThemeDefinition[] = [
	{ id: 'turquoise', name: 'Turquoise', type: 'color', swatch: '#00363f' },
	{ id: 'blue', name: 'Blue', type: 'color', swatch: '#17263e' },
	{ id: 'green', name: 'Green', type: 'color', swatch: '#0e2d1b' },
	{ id: 'orange', name: 'Orange', type: 'color', swatch: '#372009' },
	{ id: 'red', name: 'Red', type: 'color', swatch: '#3b1b18' },
	{ id: 'purple', name: 'Purple', type: 'color', swatch: '#2b1f3a' },
	{ id: 'yellow', name: 'Yellow', type: 'color', swatch: '#2a2705' },
	{ id: 'pink', name: 'Pink', type: 'color', swatch: '#381b29' },
	{ id: 'charcoal-ember', name: 'Charcoal Ember', type: 'named', swatch: '#1d1f21' },
	{ id: 'kanagawa', name: 'Kanagawa', type: 'named', swatch: '#1f1f28' },
	{ id: 'rose-pine', name: 'Rose Pine', type: 'named', swatch: '#191724' },
	{ id: 'gruvbox', name: 'Gruvbox', type: 'named', swatch: '#1d2021' },
	{ id: 'nord', name: 'Nordic', type: 'named', swatch: '#242933' },
	{ id: 'nightfox', name: 'Nightfox', type: 'named', swatch: '#192330' },
	{ id: 'everforest', name: 'Everforest', type: 'named', swatch: '#1e2326' },
	{ id: 'solarized-osaka', name: 'Solarized Osaka', type: 'named', swatch: '#001419' },
	{ id: 'terafox', name: 'Terafox', type: 'named', swatch: '#152528' },
	{ id: 'oceanic-next', name: 'Oceanic Next', type: 'named', swatch: '#162c35' },
	{ id: 'flexoki', name: 'Flexoki Moon', type: 'named', swatch: '#100f0f' },
	{ id: 'retrobox', name: 'Retrobox', type: 'named', swatch: '#1c1c1c' },
];

export const fonts: FontDefinition[] = [
	{
		id: 'ubuntu-mono',
		name: 'Ubuntu Mono',
		family: '"Ubuntu Mono", monospace',
		category: 'monospace',
		stylesheet:
			'https://fonts.googleapis.com/css2?family=Ubuntu+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap',
		default: true,
	},
	{
		id: 'fira-code',
		name: 'Fira Code',
		family: '"Fira Code", monospace',
		category: 'monospace',
		stylesheet: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;700&display=swap',
	},
	{
		id: 'jetbrains-mono',
		name: 'JetBrains Mono',
		family: '"JetBrains Mono", monospace',
		category: 'monospace',
		stylesheet: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap',
	},
	{
		id: 'roboto-mono',
		name: 'Roboto Mono',
		family: '"Roboto Mono", monospace',
		category: 'monospace',
		stylesheet: 'https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;700&display=swap',
	},
	{
		id: 'inter',
		name: 'Inter',
		family: '"Inter", sans-serif',
		category: 'sans-serif',
		stylesheet: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap',
	},
	{
		id: 'space-grotesk',
		name: 'Space Grotesk',
		family: '"Space Grotesk", sans-serif',
		category: 'sans-serif',
		stylesheet: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&display=swap',
	},
	{ id: 'hack', name: 'Hack', family: '"Hack", monospace', category: 'monospace' },
	{ id: 'commit-mono', name: 'Commit Mono', family: '"CommitMono", monospace', category: 'monospace' },
	{ id: 'comic-mono', name: 'Comic Mono', family: '"Comic Mono", monospace', category: 'monospace' },
	{ id: 'iosevka', name: 'Iosevka', family: '"Iosevka", monospace', category: 'monospace' },
	{ id: 'meslo', name: 'Meslo LG M', family: '"Meslo LG M", monospace', category: 'monospace' },
	{
		id: 'monaspace-neon',
		name: 'Monaspace Neon',
		family: '"Monaspace Neon", monospace',
		category: 'monospace',
	},
	{
		id: 'serious-shanns',
		name: 'Serious Shanns',
		family: '"Serious Shanns", monospace',
		category: 'monospace',
	},
	{ id: 'comic-shanns', name: 'Comic Shanns', family: '"Comic Shanns", monospace', category: 'monospace' },
];

export const defaultFont: FontDefinition = fonts.find((f) => f.default) ?? fonts[0];

/* Adds a font's stylesheet to <head> unless a link to it is already
 * there. BaseHead.astro links the default font's stylesheet on every page. */
function loadFontStylesheet(font: FontDefinition) {
	const url = font.stylesheet;
	if (!url) return;
	if (document.querySelector(`link[rel="stylesheet"][href="${url}"]`)) return;
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = url;
	document.head.appendChild(link);
}

export function applyTheme(themeId: string) {
	const theme = themes.find((t) => t.id === themeId);
	if (!theme) return;
	document.documentElement.setAttribute('data-theme', themeId);
}

export function applyFont(fontId: string) {
	const font = fonts.find((f) => f.id === fontId);
	if (!font) return;
	loadFontStylesheet(font);
	document.documentElement.setAttribute('data-font', fontId);
}

export function setTheme(themeId: string) {
	localStorage.setItem(STORAGE_KEY_THEME, themeId);
	applyTheme(themeId);
}

export function setFont(fontId: string) {
	localStorage.setItem(STORAGE_KEY_FONT, fontId);
	applyFont(fontId);
}

export function getStoredTheme(): string | null {
	return localStorage.getItem(STORAGE_KEY_THEME);
}

export function getStoredFont(): string | null {
	return localStorage.getItem(STORAGE_KEY_FONT);
}

/* Loads the stylesheet for the stored font. The inline first-paint
 * script in BaseHead.astro sets only the data-font attribute. This runs
 * from the bundled module script BaseHead.astro also loads, which Astro
 * defers until the document has parsed. */
export function loadStoredFontStylesheet() {
	const fontId = getStoredFont();
	if (!fontId) return;
	const font = fonts.find((f) => f.id === fontId);
	if (font) loadFontStylesheet(font);
}

export function initPreferencesInteractive() {
	loadStoredFontStylesheet();
	window.addEventListener('storage', (e) => {
		if (e.key === STORAGE_KEY_THEME && e.newValue) applyTheme(e.newValue);
		if (e.key === STORAGE_KEY_FONT && e.newValue) applyFont(e.newValue);
	});
}
