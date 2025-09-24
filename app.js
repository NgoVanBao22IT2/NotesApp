class NotesApp {
  constructor() {
    this.notes = [];
    this.currentNoteId = null;
    this.isPreviewMode = false;
    this.isMobile = window.innerWidth <= 768;

    this.initializeElements();
    this.bindEvents();
    this.loadNotes();
    this.setupOfflineSupport();
    this.setupMobileHandling();
  }

  initializeElements() {
    this.notesList = document.getElementById("notesList");
    this.noteTitle = document.getElementById("noteTitle");
    this.noteContent = document.getElementById("noteContent");
    this.previewPanel = document.getElementById("previewPanel");
    this.previewContent = document.getElementById("previewContent");
    this.searchInput = document.getElementById("searchInput");
    this.statusText = document.getElementById("statusText");
    this.offlineStatus = document.getElementById("offlineStatus");

    this.newNoteBtn = document.getElementById("newNoteBtn");
    this.previewBtn = document.getElementById("previewBtn");
    this.saveBtn = document.getElementById("saveBtn");
    this.deleteBtn = document.getElementById("deleteBtn");

    // Mobile elements
    this.sidebar = document.getElementById("sidebar");
    this.mobileMenuBtn = document.getElementById("mobileMenuBtn");
    this.mobileOverlay = document.getElementById("mobileOverlay");
    this.sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  }

  bindEvents() {
    this.newNoteBtn.addEventListener("click", () => this.createNewNote());
    this.previewBtn.addEventListener("click", () => this.togglePreview());
    this.saveBtn.addEventListener("click", () => this.saveCurrentNote());
    this.deleteBtn.addEventListener("click", () => this.deleteCurrentNote());

    this.searchInput.addEventListener("input", (e) =>
      this.searchNotes(e.target.value)
    );
    this.noteTitle.addEventListener("input", () => this.markAsModified());
    this.noteContent.addEventListener("input", () => this.markAsModified());

    // Mobile menu events
    this.mobileMenuBtn.addEventListener("click", () => this.openMobileMenu());
    this.sidebarCloseBtn.addEventListener("click", () =>
      this.closeMobileMenu()
    );
    this.mobileOverlay.addEventListener("click", () => this.closeMobileMenu());

    // Auto-save
    setInterval(() => this.autoSave(), 30000);

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) =>
      this.handleKeyboardShortcuts(e)
    );

    // Resize handler
    window.addEventListener("resize", () => this.handleResize());

    // Touch events for better mobile interaction
    this.setupTouchEvents();
  }

  setupMobileHandling() {
    this.updateMobileLayout();
  }

  setupTouchEvents() {
    // Prevent zoom on double tap for inputs
    let lastTouchEnd = 0;
    document.addEventListener(
      "touchend",
      (event) => {
        const now = new Date().getTime();
        if (now - lastTouchEnd <= 300) {
          if (
            event.target.tagName !== "INPUT" &&
            event.target.tagName !== "TEXTAREA"
          ) {
            event.preventDefault();
          }
        }
        lastTouchEnd = now;
      },
      false
    );

    // Smooth scrolling for notes list on mobile
    if (this.isMobile) {
      this.notesList.style.webkitOverflowScrolling = "touch";
    }
  }

  openMobileMenu() {
    this.sidebar.classList.add("active");
    this.mobileOverlay.classList.add("active");
    this.mobileMenuBtn.classList.add("hidden");
    document.body.style.overflow = "hidden";
  }

  closeMobileMenu() {
    this.sidebar.classList.remove("active");
    this.mobileOverlay.classList.remove("active");
    this.mobileMenuBtn.classList.remove("hidden");
    document.body.style.overflow = "";
  }

  handleResize() {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 768;

    if (wasMobile !== this.isMobile) {
      this.updateMobileLayout();
      if (!this.isMobile) {
        this.closeMobileMenu();
      }
    }
  }

  updateMobileLayout() {
    if (this.isMobile) {
      // Close preview panel if open on mobile
      if (this.isPreviewMode) {
        this.previewBtn.textContent = "Xem Trước";
        this.isPreviewMode = false;
        this.previewPanel.classList.remove("active");
      }
    }
  }

  createNewNote() {
    const newNote = {
      id: Date.now(),
      title: "Ghi chú mới",
      content: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.notes.unshift(newNote);
    this.renderNotesList();
    this.selectNote(newNote.id);
    this.noteTitle.focus();
    this.updateStatus("Đã tạo ghi chú mới");

    // Close mobile menu after creating note
    if (this.isMobile) {
      this.closeMobileMenu();
    }
  }

  selectNote(noteId) {
    this.saveCurrentNote();
    this.currentNoteId = noteId;
    const note = this.notes.find((n) => n.id === noteId);

    if (note) {
      this.noteTitle.value = note.title;
      this.noteContent.value = note.content;
      this.updatePreview();
      this.highlightActiveNote(noteId);

      // Close mobile menu after selecting note
      if (this.isMobile) {
        this.closeMobileMenu();
      }
    }
  }

  saveCurrentNote() {
    if (!this.currentNoteId) return;

    const note = this.notes.find((n) => n.id === this.currentNoteId);
    if (note) {
      note.title = this.noteTitle.value || "Ghi chú không có tiêu đề";
      note.content = this.noteContent.value;
      note.updatedAt = new Date();

      this.saveNotes();
      this.renderNotesList();
      this.updateStatus("Đã lưu");
    }
  }

  deleteCurrentNote() {
    if (!this.currentNoteId) return;

    if (confirm("Bạn có chắc muốn xóa ghi chú này?")) {
      this.notes = this.notes.filter((n) => n.id !== this.currentNoteId);
      this.saveNotes();
      this.renderNotesList();
      this.clearEditor();
      this.updateStatus("Đã xóa ghi chú");
    }
  }

  togglePreview() {
    this.isPreviewMode = !this.isPreviewMode;

    if (this.isPreviewMode) {
      this.previewPanel.classList.add("active");
      this.previewBtn.textContent = "Chỉnh Sửa";
      this.updatePreview();

      // On mobile, hide the editor completely in preview mode
      if (this.isMobile) {
        this.previewPanel.style.position = "absolute";
        this.previewPanel.style.top = "0";
        this.previewPanel.style.left = "0";
        this.previewPanel.style.right = "0";
        this.previewPanel.style.bottom = "0";
        this.previewPanel.style.zIndex = "100";
        this.previewPanel.style.background = "white";
      }
    } else {
      this.previewPanel.classList.remove("active");
      this.previewBtn.textContent = "Xem Trước";

      if (this.isMobile) {
        this.previewPanel.style.position = "";
        this.previewPanel.style.top = "";
        this.previewPanel.style.left = "";
        this.previewPanel.style.right = "";
        this.previewPanel.style.bottom = "";
        this.previewPanel.style.zIndex = "";
        this.previewPanel.style.background = "";
      }
    }
  }

  updatePreview() {
    if (this.isPreviewMode || this.previewPanel.classList.contains("active")) {
      const markdown = this.noteContent.value;
      const html = this.parseMarkdown(markdown);
      this.previewContent.innerHTML = html;
    }
  }

  parseMarkdown(text) {
    return window.parseMarkdown ? window.parseMarkdown(text) : text;
  }

  searchNotes(query) {
    const filteredNotes = this.notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query.toLowerCase()) ||
        note.content.toLowerCase().includes(query.toLowerCase())
    );
    this.renderNotesList(filteredNotes);
  }

  renderNotesList(notesToRender = this.notes) {
    this.notesList.innerHTML = "";

    if (notesToRender.length === 0) {
      const emptyState = document.createElement("div");
      emptyState.className = "empty-state";
      emptyState.style.padding = "40px 20px";
      emptyState.style.textAlign = "center";
      emptyState.style.color = "#666";
      emptyState.innerHTML = `
                <p>Chưa có ghi chú nào</p>
                <p style="font-size: 14px; margin-top: 8px;">Nhấn "Tạo Mới" để bắt đầu</p>
            `;
      this.notesList.appendChild(emptyState);
      return;
    }

    notesToRender.forEach((note) => {
      const noteElement = document.createElement("div");
      noteElement.className = "note-item";
      noteElement.dataset.noteId = note.id;

      const preview = note.content.substring(0, 100);
      const date = new Date(note.updatedAt).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      noteElement.innerHTML = `
                <h3>${note.title}</h3>
                <p>${preview}${preview.length >= 100 ? "..." : ""}</p>
                <div class="note-date">${date}</div>
            `;

      noteElement.addEventListener("click", () => this.selectNote(note.id));

      // Add touch feedback for mobile
      if (this.isMobile) {
        noteElement.addEventListener("touchstart", () => {
          noteElement.style.backgroundColor = "#bbdefb";
        });

        noteElement.addEventListener("touchend", () => {
          setTimeout(() => {
            if (!noteElement.classList.contains("active")) {
              noteElement.style.backgroundColor = "";
            }
          }, 150);
        });
      }

      this.notesList.appendChild(noteElement);
    });

    if (this.currentNoteId) {
      this.highlightActiveNote(this.currentNoteId);
    }
  }

  highlightActiveNote(noteId) {
    document.querySelectorAll(".note-item").forEach((item) => {
      item.classList.remove("active");
    });

    const activeNote = document.querySelector(`[data-note-id="${noteId}"]`);
    if (activeNote) {
      activeNote.classList.add("active");
    }
  }

  clearEditor() {
    this.currentNoteId = null;
    this.noteTitle.value = "";
    this.noteContent.value = "";
    this.previewContent.innerHTML = "";
  }

  loadNotes() {
    const saved = localStorage.getItem("notes");
    if (saved) {
      this.notes = JSON.parse(saved);
      this.renderNotesList();

      if (this.notes.length > 0) {
        this.selectNote(this.notes[0].id);
      }
    }
  }

  saveNotes() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
  }

  autoSave() {
    if (this.currentNoteId) {
      this.saveCurrentNote();
    }
  }

  markAsModified() {
    this.updateStatus("Đã chỉnh sửa");
    this.updatePreview();
  }

  updateStatus(message) {
    this.statusText.textContent = message;
    setTimeout(() => {
      this.statusText.textContent = "Sẵn sàng";
    }, 2000);
  }

  setupOfflineSupport() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js");
    }

    this.updateOnlineStatus();
    window.addEventListener("online", () => this.updateOnlineStatus());
    window.addEventListener("offline", () => this.updateOnlineStatus());
  }

  updateOnlineStatus() {
    const isOnline = navigator.onLine;
    this.offlineStatus.textContent = isOnline ? "Online" : "Offline";
    this.offlineStatus.className = `offline-indicator ${
      isOnline ? "online" : "offline"
    }`;
  }

  handleKeyboardShortcuts(e) {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case "s":
          e.preventDefault();
          this.saveCurrentNote();
          break;
        case "n":
          e.preventDefault();
          this.createNewNote();
          break;
        case "p":
          e.preventDefault();
          this.togglePreview();
          break;
      }
    }
  }
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  new NotesApp();
});
