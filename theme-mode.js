(function () {
  const body = document.body;
  const storageKey = 'portfolio-theme';
  const allowedThemes = ['dark', 'light'];
  const museumPalettePage = (
    body.classList.contains('museum-home') ||
    body.classList.contains('project-page') ||
    body.classList.contains('journal-page')
  );
  let theme = museumPalettePage
    ? 'light'
    : allowedThemes.includes(body.dataset.theme)
      ? body.dataset.theme
      : 'dark';

  if (!museumPalettePage) {
    try {
      const storedTheme = window.localStorage.getItem(storageKey);
      if (allowedThemes.includes(storedTheme)) theme = storedTheme;
    } catch (error) {
      console.warn('Theme preference could not be read; using the current page theme.', error);
    }
  }

  body.dataset.theme = theme;
  let button = document.querySelector('[data-theme-toggle]');
  if (!button) {
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    button = document.createElement('button');
    button.className = 'site-theme-toggle';
    button.type = 'button';
    button.dataset.themeToggle = '';
    button.innerHTML = '<span class="theme-toggle-symbol" aria-hidden="true">◐</span><span data-theme-label></span>';
    nav.appendChild(button);
  }

  const label = button.querySelector('[data-theme-label]');

  function updateThemeButton() {
    const nextTheme = body.dataset.theme === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
    button.setAttribute('aria-pressed', String(body.dataset.theme === 'light'));
    if (label) label.textContent = `${nextTheme[0].toUpperCase()}${nextTheme.slice(1)} mode`;
    else button.textContent = `◐ ${nextTheme[0].toUpperCase()}${nextTheme.slice(1)} mode`;

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      if (museumPalettePage) {
        themeColor.content = body.dataset.theme === 'light' ? '#F5EFE5' : '#211C1D';
      } else {
        themeColor.content = body.dataset.theme === 'light' ? '#F3F8F5' : '#091A20';
      }
    }
  }

  updateThemeButton();
  button.addEventListener('click', () => {
    body.dataset.theme = body.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!museumPalettePage) {
      try {
        window.localStorage.setItem(storageKey, body.dataset.theme);
      } catch (error) {
        console.warn('Theme preference could not be saved.', error);
      }
    }
    updateThemeButton();
  });
})();
