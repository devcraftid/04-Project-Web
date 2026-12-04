/** Tailwind scans the HTML and application JS so runtime utility classes are included. */
module.exports = {
  content: ['./*.html', './assets/js/**/*.js'],
  theme: { extend: {} },
  plugins: [],
};
