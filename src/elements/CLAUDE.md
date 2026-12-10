# src/elements: the post components

- Every `<ao-*>` tag name and attribute is frozen (posts use them): add, never rename or drop.
- The folder is the tag: `ao-x/element.js` (ends with `customElements.define('ao-x', AoX)`) and `ao-x/style.css`
  (inlined into the articles that use it, after the page's stylesheets, so a rule as specific as one in `prose.css`
  wins over it). A new one also needs a `## <ao-x>` section in `docs/COMPONENTS.md` and a spec in `tests/e2e/elements/`.
- Never import CSS from JS here. Shared helpers: `_lib/` (pure) and `_core/` (players, viewer). Dynamic imports go
  through `src/scripts/lazy.js`.
- A component that plays gives its element `aoPlay()`, `aoPause()` (and `aoPlaying()`, `aoTitle()`, `aoClock()`) and
  calls `claim(this)` when it starts (`_core/player.js`).
- Keep each element's own `connectedCallback`, `disconnectedCallback` and `_ready` guard: the homepage's reader
  connects and disconnects posts.
