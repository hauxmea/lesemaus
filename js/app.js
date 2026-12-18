/* ==========================================================================
   Lesemaus · Prototyp · Routen (Informationsarchitektur, Folie 29)
   Tab-Leiste: Home · Leseclubs · Entdecken · Bibliothek, Profil über den Avatar
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { BOOKS, PEOPLE, CLUBS } = A;

  A.start([
    { name: 'heute', re: /^\/heute$/, tab: 'heute', root: true, title: () => 'Home' },
    { name: 'mitteilungen', re: /^\/mitteilungen$/, parent: '#/heute', title: () => 'Mitteilungen', enter: () => A.enterAlerts() },
    { name: 'clubs', re: /^\/clubs$/, tab: 'clubs', root: true, title: () => 'Leseclubs' },
    { name: 'vote', re: /^\/club\/(pcy)\/abstimmung$/, tab: 'clubs', parent: '#/club/pcy', title: () => 'Abstimmung' },
    { name: 'discussion', re: /^\/club\/(pcy)\/diskussion$/, tab: 'clubs', parent: '#/club/pcy', title: () => 'Diskussion' },
    { name: 'club', re: /^\/club\/(\w+)$/, tab: 'clubs', parent: '#/clubs', title: (id) => CLUBS[id]?.name || 'Club' },
    { name: 'entdecken', re: /^\/entdecken$/, tab: 'entdecken', root: true, title: () => 'Entdecken' },
    { name: 'lust', re: /^\/entdecken\/lust$/, tab: 'entdecken', parent: '#/entdecken', title: () => 'Worauf hast du Lust?' },
    { name: 'bookview', re: /^\/buch\/secret-history$/, book: true, parent: '#/bibliothek', title: () => 'The Secret History' },
    { name: 'bookdetail', re: /^\/buch\/([\w-]+)$/, parent: '#/entdecken', title: (id) => BOOKS[id]?.title || 'Buch' },
    { name: 'person', re: /^\/person\/(\w+)$/, parent: '#/club/pcy', title: (id) => PEOPLE[id]?.name || 'Person' },
    { name: 'bibliothek', re: /^\/bibliothek$/, tab: 'bibliothek', root: true, title: () => 'Bibliothek' },
    { name: 'import', re: /^\/import$/, tab: 'bibliothek', parent: '#/bibliothek', title: () => 'Goodreads-Import' },
    { name: 'profil', re: /^\/profil$/, tab: 'profil', root: true, title: () => 'Profil' },
    { name: 'onboarding', re: /^\/einladung(?:\/\w+)?$/, chrome: 'none', transient: true, title: () => 'Einladung', enter: (p, prev) => A.enterOnboarding(p, prev) },
  ]);
})();
