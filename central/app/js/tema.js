// Roda antes de tudo: tema salvo e proteção contra a Central ser aberta escondida dentro de outro site.
try { if (localStorage.getItem('central-tema') !== 'escuro') document.body.classList.add('claro'); } catch (e) { document.body.classList.add('claro'); }
if (window.top !== window.self) {
  document.documentElement.style.display = 'none';
  try { window.top.location = window.self.location.href; } catch (e) {}
}
