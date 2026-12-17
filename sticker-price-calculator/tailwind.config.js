/* Tailwind build config. Rebuild css/tailwind.css after changing classes in index.html or js/*.js:
   npx tailwindcss@3.4.17 -c tailwind.config.js -i css/tailwind.src.css -o css/tailwind.css --minify */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  darkMode: 'media',
  theme: {extend: {fontFamily: {sans: ['Montserrat', 'system-ui', 'sans-serif']}, colors: {bg: 'var(--bg)', card: 'var(--card)', ink: 'var(--ink)', mute: 'var(--mute)', line: 'var(--line)', acc: 'var(--acc)', accsoft: 'var(--accsoft)'}}}
};
