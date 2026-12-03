(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  const KEY_PREFIX = 'tlias_studio_v1_';

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(KEY_PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(KEY_PREFIX + key, JSON.stringify(val));
    } catch (_) {}
  }

  window.TLIAS.storage = {
    getTheme() {
      return loadJson('theme', 'dark');
    },
    setTheme(theme) {
      saveJson('theme', theme);
    },
    getCompletedChapters() {
      return new Set(loadJson('completed_chapters', []));
    },
    toggleChapterCompleted(chId) {
      const set = this.getCompletedChapters();
      if (set.has(chId)) set.delete(chId);
      else set.add(chId);
      saveJson('completed_chapters', Array.from(set));
      return set.has(chId);
    },
    getBookmarks() {
      return new Set(loadJson('bookmarks', []));
    },
    toggleBookmark(chId) {
      const set = this.getBookmarks();
      if (set.has(chId)) set.delete(chId);
      else set.add(chId);
      saveJson('bookmarks', Array.from(set));
      return set.has(chId);
    },
    getPassChecks() {
      return new Set(loadJson('pass_checks', []));
    },
    togglePassCheck(stepId) {
      const set = this.getPassChecks();
      if (set.has(stepId)) set.delete(stepId);
      else set.add(stepId);
      saveJson('pass_checks', Array.from(set));
      return set.has(stepId);
    },
    getLastChapter() {
      return loadJson('last_chapter', 'ch01');
    },
    setLastChapter(chId) {
      saveJson('last_chapter', chId);
    }
  };
})();
