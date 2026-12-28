/* =====================================================================
   theme-box.js — the Theme box as a remote for the Archive's music player (2026-12-27)
   Plan: Project doc claude/battlefields-pages-plan.md ("Shared and new").

     <div class="cs-theme" data-track="battlefield-the-backrooms">
       <button class="cs-theme-btn" type="button" hidden> … </button>
       <div class="cs-theme-meta"> … <div class="cs-theme-title">Forgotten Memory</div> … <div class="cs-theme-note"></div></div>
     </div>
     <script src="../js/theme-box.js"></script>      (before js/site-page.js and the shell)

   On a battlefield sheet (and, from part 4, in the spotlight of battlefields.html). The track plays in the
   Archive's player (lore/archive-music.js, loaded by lore/archive-shell.js), so it keeps playing from page to
   page, as a Champion's theme does from their sheet (js/champion-sheet.js). Nothing plays without a press:
   the player only carries on when it was already on.
   A press: the box's track is playing, so pause; the player follows the page and this is the page's own track
   (<body data-track>), so music on, still following; otherwise play this track (Follow page off).
   Without JavaScript the box shows the title and the credit and has no button: the button is written hidden.
   ===================================================================== */
(function () {
  'use strict';
  var boxes = [].slice.call(document.querySelectorAll('.cs-theme[data-track]'));
  if (!boxes.length) return;
  var own = document.body.getAttribute('data-track'), queued = null;      // queued: a press before the player has loaded
  function render() {
    var M = window.ArchiveMusic, st = M && M.state ? M.state() : null;
    boxes.forEach(function (box) {
      var id = box.getAttribute('data-track'), btn = box.querySelector('.cs-theme-btn'), note = box.querySelector('.cs-theme-note'), title = box.querySelector('.cs-theme-title');
      var cur = !!(st && st.track === id), on = cur && st.playing, missing = cur && st.missing;
      if (!btn) return;
      btn.hidden = false;
      box.classList.toggle('is-playing', !!on);
      box.classList.toggle('is-missing', !!missing);
      btn.disabled = !!missing;
      btn.setAttribute('aria-label', on ? 'Pause music' : 'Play theme: ' + (title ? title.textContent : ''));
      btn.title = on ? 'Pause music' : 'Plays in the music player (bottom right), and keeps playing in The Archive';
      if (note) note.textContent = missing ? 'Audio file not found' : '';
    });
  }
  function press(box) {
    var id = box.getAttribute('data-track'), M = window.ArchiveMusic, st;
    if (!M) { queued = box; return; }
    st = M.state();
    if (st.playing && st.track === id) M.pause();
    else if (st.follow && own === id) M.play();
    else M.pick(id);
  }
  boxes.forEach(function (box) {
    var btn = box.querySelector('.cs-theme-btn');
    if (btn) btn.addEventListener('click', function () { press(box); });
  });
  document.addEventListener('archive:music', function () {
    if (queued && window.ArchiveMusic) { var b = queued; queued = null; press(b); }
    render();
  });
  render();
})();
