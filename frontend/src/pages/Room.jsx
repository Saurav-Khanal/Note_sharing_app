import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./Room.css";

const Room = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState(null);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragging, setDragging] = useState(false);

  const Uploadhandle = async () => {
    if (!title || !subject || !file) {
      setUploadError("Please fill in title, subject, and choose a file.");
      return;
    }
    setUploadError("");
    setUploading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("subject", subject);
    formData.append("file", file);
    try {
      await api.post(`/notes/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setTitle("");
      setSubject("");
      setFile(null);
      setShowUpload(false);
      const res = await api.get(`/notes/${id}`);
      setNotes(res.data.notes);
    } catch (err) {
      console.log(err);
      setUploadError(err.response?.data?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await api.get(`/notes/${id}`);
        setNotes(res.data.notes);
      } catch (err) {
        console.log(err);
      }
    };
    fetchNotes();
  }, [id]);

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await api.delete(`/notes/${noteId}`);
      setNotes(notes.filter((n) => n._id !== noteId));
    } catch (err) {
      console.log(err);
    }
  };

  const visibleNotes = notes
    .filter((n) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (n.title || "").toLowerCase().includes(q) ||
        (n.subject || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sort === "newest")
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      if (sort === "oldest")
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      return (a.title || "").localeCompare(b.title || "");
    });

  const getFileUrl = (note) =>
    `${(import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace("/api", "")}${note.fileUrl}`;

  const isPdfNote = (note) =>
    (note.fileUrl || "").toLowerCase().endsWith(".pdf") ||
    note.fileType === "pdf";

  return (
    <div className="room-page-wrapper">
      {/* Top Bar */}
      <header className="room-topbar">
        <div className="room-topbar-left">
          <button className="room-back-btn" onClick={() => navigate("/dashboard")}>
            ← Back to Dashboard
          </button>
          <div className="room-title-area">
            <h1>Classroom Notes</h1>
            <span className="note-count-pill">
              {notes.length} {notes.length === 1 ? "resource" : "resources"}
            </span>
          </div>
        </div>

        {user?.role === "teacher" && (
          <button
            className="upload-trigger-btn"
            onClick={() => {
              setShowUpload((s) => !s);
              setUploadError("");
            }}
          >
            {showUpload ? "Close Upload" : "+ Upload Note"}
          </button>
        )}
      </header>

      <main className="room-main">
        {/* Upload Panel (Teachers only) */}
        {user?.role === "teacher" && showUpload && (
          <section className="upload-panel">
            <div className="upload-panel-header">
              <h2>Upload New Note</h2>
              <p>Share a PDF or image with your classroom</p>
            </div>

            {uploadError && (
              <div className="upload-error-banner" role="alert">
                {uploadError}
              </div>
            )}

            <div className="upload-grid">
              <div className="upload-fields">
                <label htmlFor="note-title">Title</label>
                <input
                  id="note-title"
                  type="text"
                  placeholder="e.g. Chapter 3 - Database Normalization"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <label htmlFor="note-subject">Subject</label>
                <input
                  id="note-subject"
                  type="text"
                  placeholder="e.g. DBMS / Computer Science"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div
                className={`upload-dropzone ${dragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const f = e.dataTransfer.files[0];
                  if (f) setFile(f);
                }}
                onClick={() => document.getElementById("note-file-input").click()}
              >
                <div className="dropzone-icon">↑</div>
                {file ? (
                  <div className="selected-file-info">
                    <strong>{file.name}</strong>
                    <span>Click or drop to replace file</span>
                  </div>
                ) : (
                  <div className="dropzone-prompt">
                    <strong>Click to select</strong> or drag & drop a PDF / Image
                  </div>
                )}
                <input
                  id="note-file-input"
                  type="file"
                  accept="application/pdf,image/*"
                  style={{ display: "none" }}
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
              </div>
            </div>

            <div className="upload-panel-footer">
              <button
                className="upload-cancel-btn"
                onClick={() => {
                  setShowUpload(false);
                  setUploadError("");
                }}
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                className="upload-submit-btn"
                onClick={Uploadhandle}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Upload Note"}
              </button>
            </div>
          </section>
        )}

        {/* Controls Bar */}
        <section className="room-controls">
          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search notes by title or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search notes"
            />
          </div>

          <div className="sort-box">
            <label htmlFor="sort-select">Sort:</label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="alpha">Title A–Z</option>
            </select>
          </div>
        </section>

        {/* Notes Grid / List */}
        {visibleNotes.length === 0 ? (
          <div className="room-empty-card">
            <div className="empty-badge">0 Notes</div>
            <h3>
              {notes.length === 0
                ? "No notes uploaded yet"
                : "No matching notes found"}
            </h3>
            <p>
              {notes.length === 0
                ? user?.role === "teacher"
                  ? "Upload your first PDF or image note using the button above."
                  : "Your teacher hasn't uploaded any notes to this room yet."
                : "Try adjusting your search keyword or clearing the filter."}
            </p>
          </div>
        ) : (
          <div className="notes-grid">
            {visibleNotes.map((note) => {
              const pdf = isPdfNote(note);
              return (
                <article className="modern-note-card" key={note._id}>
                  <div className="note-card-top">
                    <span className={`file-badge ${pdf ? "badge-pdf" : "badge-img"}`}>
                      {pdf ? "PDF" : "IMG"}
                    </span>
                    <span className="subject-pill">{note.subject || "General"}</span>
                  </div>

                  <div className="note-card-body">
                    <h3>{note.title}</h3>
                  </div>

                  <div className="note-card-footer">
                    <a
                      className="note-view-btn"
                      href={getFileUrl(note)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open File ↗
                    </a>
                    {user?.role === "teacher" && (
                      <button
                        className="note-delete-btn"
                        onClick={() => handleDeleteNote(note._id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Room;