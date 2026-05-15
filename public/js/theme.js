/* theme.js — alternância claro/escuro */
(function () {
  var saved = localStorage.getItem('theme') || 'light';
  applyTheme(saved);
})();

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  var icon = document.getElementById('theme-icon');
  if (icon) icon.className = t === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
}

function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme') || 'light';
  var next    = current === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', next);
  applyTheme(next);
}
