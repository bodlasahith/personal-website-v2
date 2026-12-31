// ============================================
// quickview.js — "Quick view": every room's content as a plain list
// For visitors who'd rather read than walk (recruiters on a deadline,
// keyboard/screen-reader users, phones). Built from the same room defs the
// game uses, so it never drifts from what's in the building. Opening an
// entry shows the same panel the hologram opens; closing it returns here.
// Open with the HUD button, the L key, or a #quick link.
// ============================================

// Navigation holograms and "coming soon" placeholders aren't content.
const SKIP_IDS = new Set(["lobby-dir", "lab-directory"]);
const isPlaceholder = (h) => h.id.endsWith("-soon");

// Pull the room list into plain data: [{ roomId, name, color, entries, comingSoon }]
export function collectRooms(rooms, order) {
  return order
    .filter((id) => rooms[id])
    .map((roomId) => {
      const def = rooms[roomId];
      const holos = def.holograms || [];
      const soon = holos.find(isPlaceholder);
      const entries = holos
        .filter((h) => !SKIP_IDS.has(h.id) && !isPlaceholder(h) && h.items && h.items.length)
        .map((h) => ({ id: h.id, items: h.items }));
      return {
        roomId,
        // Item labels are more specific than banner names ("COMPUTER LAB · WEB" vs "LAB · FLOOR 3").
        name: (entries[0] && entries[0].items[0].roomLabel) || def.name,
        color: def.accentColor,
        entries,
        comingSoon: soon ? soon.items[0].subtitle || "Coming soon" : null,
      };
    })
    .filter((r) => r.entries.length || r.comingSoon);
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export class QuickView {
  // panel: the PanelSystem; rooms: ROOMS registry; order: room ids in reading order
  constructor(panel, rooms, order) {
    this.panel = panel;
    this.overlay = document.getElementById("quick-overlay");
    this.list = document.getElementById("quick-list");
    this.closeBtn = document.getElementById("quick-close");
    this.openBtn = document.getElementById("quick-open");
    this.isOpen = false;
    this.rooms = collectRooms(rooms, order);
    this._lastFocus = null;

    this._render();

    this.closeBtn.addEventListener("click", () => this.close());
    this.openBtn.addEventListener("click", () => (this.isOpen ? this.close() : this.open()));
    this.overlay.addEventListener("click", (e) => {
      if (e.target === this.overlay) this.close();
    });
    this.list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-entry]");
      if (!btn) return;
      const [ri, ei, ii] = btn.dataset.entry.split(":").map(Number);
      const room = this.rooms[ri];
      this.panel.open(room.entries[ei].items, ii, room.roomId);
    });

    window.addEventListener("keydown", (e) => {
      // The panel sits above this list and handles its own Escape first
      // (it calls preventDefault), so one Escape closes one layer.
      if (e.key === "Escape" && this.isOpen && !e.defaultPrevented && !this.panel.isOpen) {
        e.preventDefault();
        this.close();
        return;
      }
      if ((e.key === "l" || e.key === "L") && !this.panel.isOpen && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        this.isOpen ? this.close() : this.open();
      }
    });
  }

  _render() {
    this.list.innerHTML = this.rooms
      .map((room, ri) => {
        const entries = room.entries
          .map((entry, ei) => {
            // One button per page, so multi-page holograms (Skills) are all reachable.
            return entry.items
              .map(
                (it, ii) => `
                <li><button type="button" class="quick-item" data-entry="${ri}:${ei}:${ii}">
                  <span class="quick-item-title">${esc(it.title)}</span>
                  ${it.subtitle ? `<span class="quick-item-sub">${esc(it.subtitle)}</span>` : ""}
                </button></li>`,
              )
              .join("");
          })
          .join("");
        const soon = room.comingSoon
          ? `<li class="quick-soon">Under construction · ${esc(room.comingSoon)}</li>`
          : "";
        return `
          <section class="quick-room" style="--room-accent:${esc(room.color)}">
            <h3 class="quick-room-name">${esc(room.name)}</h3>
            <ul>${entries}${soon}</ul>
          </section>`;
      })
      .join("");
  }

  open() {
    if (this.isOpen) return;
    this._lastFocus = document.activeElement;
    this.overlay.classList.remove("hidden");
    requestAnimationFrame(() => this.overlay.classList.add("visible"));
    this.openBtn.setAttribute("aria-expanded", "true");
    this.isOpen = true;
    const first = this.list.querySelector(".quick-item");
    (first || this.closeBtn).focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.overlay.classList.remove("visible");
    setTimeout(() => this.overlay.classList.add("hidden"), 280);
    this.openBtn.setAttribute("aria-expanded", "false");
    this.isOpen = false;
    if (this._lastFocus && this._lastFocus.focus) this._lastFocus.focus({ preventScroll: true });
  }
}
