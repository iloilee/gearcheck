(function () {
  try {
    var t = localStorage.getItem('gearcheck:theme');
    var root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(t === 'light' ? 'light' : 'dark');
  } catch (e) {}
})();
