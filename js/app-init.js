// ==========================================
// MOBILE SIDEBAR TOGGLE
// ==========================================
function toggleMobileSidebar() {
    const sidebar = document.getElementById('macSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const menuBtn = document.getElementById('mobileMenuBtn');

    if (sidebar && overlay) {
        const isOpen = sidebar.classList.contains('open');

        if (isOpen) {
            sidebar.classList.remove('open');
            overlay.classList.remove('show');
            if (menuBtn) menuBtn.textContent = '☰';
        } else {
            sidebar.classList.add('open');
            overlay.classList.add('show');
            if (menuBtn) menuBtn.textContent = '✕';
        }
    }
}

// Close sidebar when clicking a sidebar item on mobile
const originalSwitchTab = typeof switchTab === 'function' ? switchTab : null;
document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', function () {
        // Close mobile sidebar after selecting a tab
        if (window.innerWidth <= 768) {
            const sidebar = document.getElementById('macSidebar');
            const overlay = document.getElementById('sidebarOverlay');
            const menuBtn = document.getElementById('mobileMenuBtn');

            if (sidebar) sidebar.classList.remove('open');
            if (overlay) overlay.classList.remove('show');
            if (menuBtn) menuBtn.textContent = '☰';
        }
    });
});

// Close sidebar on window resize to desktop
window.addEventListener('resize', function () {
    if (window.innerWidth > 768) {
        const sidebar = document.getElementById('macSidebar');
        const overlay = document.getElementById('sidebarOverlay');
        const menuBtn = document.getElementById('mobileMenuBtn');

        if (sidebar) sidebar.classList.remove('open');
        if (overlay) overlay.classList.remove('show');
        if (menuBtn) menuBtn.textContent = '☰';
    }
});

// API Key UI sync & Clock / Version (Modal functions unified in Script #6)

// Collapsible Extra Sidebar Section
function toggleExtraSidebar(forceOpen) {
    const group = document.getElementById('extraSidebarGroup');
    const arrow = document.getElementById('extraSidebarArrow');
    if (!group) return;
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : group.style.display === 'none';
    group.style.display = shouldOpen ? 'block' : 'none';
    if (arrow) arrow.textContent = shouldOpen ? '▾' : '▸';
}

// PWA Install & Service Worker
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'inline-flex';
});

window.installPWA = async function () {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
        await deferredInstallPrompt.userChoice;
    } catch (e) { /* ignore */ }
    deferredInstallPrompt = null;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
};

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

// Clock / Version
function updateHeaderClock() {
    const clock = document.getElementById('headerClock');
    if (clock) {
        // Formatting based on user request: vYYYY.MM.DD HH:MM
        const version = `v2026.12.19 00:05`;
        clock.textContent = version;
    }
}

// Init immediately
window.updateApiStatus();
updateHeaderClock();

// And on load ensure it runs
document.addEventListener('DOMContentLoaded', () => {
    window.updateApiStatus();
    updateHeaderClock();
    if (typeof window.loadDirectorSettingsUI === 'function') window.loadDirectorSettingsUI();
    if (typeof window.loadCorsUploadConfig === 'function') window.loadCorsUploadConfig();
});
