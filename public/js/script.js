document.addEventListener('DOMContentLoaded', () => {
    const legacySwitch = document.getElementById('darkModeSwitchLegacy');
    const legacyPreview = document.getElementById('legacyPreview');

    const initialLegacyTheme = localStorage.getItem('bsTheme') || 'dark';
    legacyPreview.setAttribute('data-bs-theme', initialLegacyTheme);
    legacySwitch.checked = initialLegacyTheme === 'dark';

    legacySwitch.addEventListener('change', function () {
        const legacyTheme = this.checked ? 'dark' : 'light';
        legacyPreview.setAttribute('data-bs-theme', legacyTheme);
        localStorage.setItem('bsTheme', legacyTheme);
    });

    const extendedSwitch = document.getElementById('darkModeSwitchExtended');
    const systemModeButton = document.getElementById('systemModeButton');
    const themeStatus = document.getElementById('themeStatus');
    const extendedPreview = document.getElementById('extendedPreview');
    const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

    const getStoredMode = () => localStorage.getItem('bsThemeMode') || 'system';

    const getActiveTheme = (mode) => {
        if (mode === 'system') {
            return colorSchemeMedia.matches ? 'dark' : 'light';
        }
        return mode;
    };

    const setMode = (mode) => {
        const activeTheme = getActiveTheme(mode);
        extendedPreview.setAttribute('data-bs-theme', activeTheme);
        extendedSwitch.checked = activeTheme === 'dark';
        localStorage.setItem('bsThemeMode', mode);

        // Keep all user-facing state labels centralized for easier updates.
        themeStatus.textContent = `Current mode: ${mode} (${activeTheme} active)`;
        systemModeButton.classList.toggle('active', mode === 'system');
    };

    extendedSwitch.addEventListener('change', function () {
        setMode(this.checked ? 'dark' : 'light');
    });

    systemModeButton.addEventListener('click', () => {
        setMode('system');
    });

    // React to OS preference changes only while system mode is active.
    colorSchemeMedia.addEventListener('change', () => {
        if (getStoredMode() === 'system') {
            setMode('system');
        }
    });

    // Initialize tooltips for any matching trigger elements.
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((tooltipTriggerEl) => {
        new bootstrap.Tooltip(tooltipTriggerEl);
    });

    setMode(getStoredMode());
});