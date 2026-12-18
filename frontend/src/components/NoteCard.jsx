import React from "react";

const NoteCard = ({ note, isTeacher, onDelete }) => {
  const fileUrl = `${
    (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
      "/api",
      ""
    )
  }${note.fileUrl}`;

  return (
    <div className="note-card">
      <div className="note-info">
        <h3>{note.title}</h3>
        <p>{note.subject}</p>
      </div>
      <div className="note-actions">
        <a
          className="view-link"
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
        >
          view
        </a>
        {isTeacher && (
          <button
            className="delete-note-btn"
            onClick={() => onDelete(note._id)}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default NoteCard;