// ============================================
// panel.js — Holographic reading panels
// ============================================

export class PanelSystem {
  constructor() {
    this.overlay = document.getElementById("panel-overlay");
    this.card = document.getElementById("panel-card");
    this.content = document.getElementById("panel-content");
    this.navPrev = document.getElementById("panel-prev");
    this.navNext = document.getElementById("panel-next");
    this.tagsEl = document.getElementById("panel-tags");
    this.closeBtn = document.getElementById("panel-close");

    this.isOpen = false;
    this.currentItems = []; // array of content objects for prev/next
    this.currentIndex = 0;
    this.currentRoom = "lobby";

    this._mouseMoveHandler = this._onMouseMove.bind(this);
    this._mouseLeaveHandler = this._onMouseLeave.bind(this);
    this._gyroHandler = this._onGyro.bind(this);

    this._bindControls();
  }

  // Open a panel with a list of items (for prev/next nav) starting at index
  open(items, index = 0, room = "lobby") {
    this.currentItems = Array.isArray(items) ? items : [items];
    this.currentIndex = index;
    this.currentRoom = room;

    this.card.dataset.room = room;
    this.overlay.classList.remove("hidden");

    requestAnimationFrame(() => {
      this.overlay.classList.add("visible");
    });

    this._render();
    this._attachHoloListeners();
    this.isOpen = true;
  }

  close() {
    if (!this.isOpen) return;
    this.overlay.classList.remove("visible");
    this._detachHoloListeners();

    // Reset tilt
    this.card.style.setProperty("--rx", 0);
    this.card.style.setProperty("--ry", 0);

    setTimeout(() => {
      this.overlay.classList.add("hidden");
    }, 280);

    this.isOpen = false;
  }

  _render() {
    const item = this.currentItems[this.currentIndex];
    if (!item) return;

    // Populate content
    this.content.innerHTML = item.html || this._defaultHTML(item);

    // Tags: the default layout already lists them in the body (.tech-tags),
    // so the footer only shows them for items that supply their own HTML.
    this.tagsEl.innerHTML = "";
    if (item.tags && item.html) {
      item.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = tag;
        this.tagsEl.appendChild(span);
      });
    }

    // Nav
    this.navPrev.disabled = this.currentIndex === 0;
    this.navNext.disabled = this.currentIndex === this.currentItems.length - 1;

    if (this.currentItems.length <= 1) {
      this.navPrev.style.visibility = "hidden";
      this.navNext.style.visibility = "hidden";
    } else {
      this.navPrev.style.visibility = "";
      this.navNext.style.visibility = "";
    }

    // Hologram special styles
    if (item.holoId) {
      this.card.dataset.hologram = item.holoId;
    } else {
      delete this.card.dataset.hologram;
    }
  }

  _defaultHTML(item) {
    return `
      <div class="panel-room-label">${item.roomLabel || ""}</div>
      <h2 class="panel-title">${item.title || ""}</h2>
      <p class="panel-subtitle">${item.subtitle || ""}</p>
      <div class="panel-divider"></div>
      <div class="panel-body">${item.body || ""}</div>
      ${
        item.links
          ? `<div style="margin-top:16px">${item.links
              .map(
                (l) =>
                  `<a class="panel-link" href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`,
              )
              .join("")}</div>`
          : ""
      }
      ${
        item.tags
          ? `<div class="tech-tags">${item.tags
              .map((t) => `<span class="tech-tag">${t}</span>`)
              .join("")}</div>`
          : ""
      }
    `;
  }

  _bindControls() {
    this.closeBtn.addEventListener("click", () => this.close());

    this.navPrev.addEventListener("click", () => {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        this._render();
      }
    });

    this.navNext.addEventListener("click", () => {
      if (this.currentIndex < this.currentItems.length - 1) {
        this.currentIndex++;
        this._render();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (!this.isOpen) return;
      if (e.key === "Escape" || e.key === "e" || e.key === "E") {
        e.preventDefault();
        this.close();
      }
      if (e.key === "ArrowLeft") {
        this.navPrev.click();
        e.preventDefault();
      }
      if (e.key === "ArrowRight") {
        this.navNext.click();
        e.preventDefault();
      }
    });

    // Click overlay backdrop to close
    this.overlay.addEventListener("click", (e) => {
      if (e.target === this.overlay) this.close();
    });
  }

  // ---- Holographic tilt effect ----

  _attachHoloListeners() {
    this.card.addEventListener("mousemove", this._mouseMoveHandler);
    this.card.addEventListener("mouseleave", this._mouseLeaveHandler);

    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", this._gyroHandler);
    }
  }

  _detachHoloListeners() {
    this.card.removeEventListener("mousemove", this._mouseMoveHandler);
    this.card.removeEventListener("mouseleave", this._mouseLeaveHandler);
    window.removeEventListener("deviceorientation", this._gyroHandler);
  }

  _onMouseMove(e) {
    const rect = this.card.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    const mx = ((e.clientX - rect.left) / rect.width) * 100 + "%";
    const my = ((e.clientY - rect.top) / rect.height) * 100 + "%";

    this.card.style.setProperty("--rx", rx);
    this.card.style.setProperty("--ry", ry);
    this.card.style.setProperty("--mx", mx);
    this.card.style.setProperty("--my", my);
  }

  _onMouseLeave() {
    // Spring back
    this.card.style.setProperty("--rx", 0);
    this.card.style.setProperty("--ry", 0);
  }

  _onGyro(e) {
    if (!this.isOpen) return;
    const rx = Math.max(-1, Math.min(1, (e.gamma || 0) / 20));
    const ry = Math.max(-1, Math.min(1, (e.beta || 0) / 20));
    this.card.style.setProperty("--rx", rx);
    this.card.style.setProperty("--ry", ry);
    this.card.style.setProperty("--mx", "50%");
    this.card.style.setProperty("--my", "50%");
  }
}

// ---- About panel (P key) ----
export class AboutPanel {
  constructor() {
    this.overlay = document.getElementById("about-overlay");
    this.panel = document.getElementById("about-panel");
    this.closeBtn = document.getElementById("about-close");
    this.isOpen = false;

    this._mouseMoveHandler = this._onMouseMove.bind(this);
    this._mouseLeaveHandler = this._onMouseLeave.bind(this);

    this.closeBtn.addEventListener("click", () => this.close());
    this.overlay.addEventListener("click", (e) => {
      if (e.target === this.overlay) this.close();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        this.isOpen ? this.close() : this.open();
      }
      if (e.key === "Escape" && this.isOpen) this.close();
    });
  }

  open() {
    this.overlay.classList.remove("hidden");
    requestAnimationFrame(() => this.overlay.classList.add("visible"));
    this.panel.addEventListener("mousemove", this._mouseMoveHandler);
    this.panel.addEventListener("mouseleave", this._mouseLeaveHandler);
    this.isOpen = true;
  }

  close() {
    this.overlay.classList.remove("visible");
    this.panel.removeEventListener("mousemove", this._mouseMoveHandler);
    this.panel.removeEventListener("mouseleave", this._mouseLeaveHandler);
    this.panel.style.setProperty("--rx", 0);
    this.panel.style.setProperty("--ry", 0);
    setTimeout(() => this.overlay.classList.add("hidden"), 280);
    this.isOpen = false;
  }

  _onMouseMove(e) {
    const rect = this.panel.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.panel.style.setProperty("--rx", rx);
    this.panel.style.setProperty("--ry", ry);
  }

  _onMouseLeave() {
    this.panel.style.setProperty("--rx", 0);
    this.panel.style.setProperty("--ry", 0);
  }
}
