function revealBookmark() {
  const target = document.getElementById(location.hash.slice(1));
  const example = target && target.closest('details.worked');
  if (example) {
    example.open = true;
    requestAnimationFrame(() => target.scrollIntoView());
  }
}
revealBookmark();
addEventListener('hashchange', revealBookmark);
