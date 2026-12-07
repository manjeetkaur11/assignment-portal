import { useState } from "react";

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AssignmentList({
  role,
  assignments,
  onToggleStatus,
  onSubmitFile,
  onUpdateTeacherNote,
  onEditAssignment,
  onDeleteAssignment,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [draftFiles, setDraftFiles] = useState({});
  const [draftNotes, setDraftNotes] = useState({});

  function startEditing(item) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditSubject(item.subject);
    setEditDueDate(item.dueDate);
  }

  function cancelEditing() {
    setEditingId(null);
  }

  function saveEditing(e, id) {
    e.preventDefault();
    if (!editTitle.trim() || !editSubject.trim() || !editDueDate) return;
    onEditAssignment(id, {
      title: editTitle.trim(),
      subject: editSubject.trim(),
      dueDate: editDueDate,
    });
    setEditingId(null);
  }

  function handleCardFileSelect(id, file) {
    if (!file) return;
    setDraftFiles((prev) => ({
      ...prev,
      [id]: {
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        previewUrl: URL.createObjectURL(file),
        uploadedAt: new Date().toLocaleString(),
      },
    }));
  }

  function handleCardSubmit(id) {
    const selectedFile = draftFiles[id];
    if (!selectedFile) return;
    onSubmitFile(id, selectedFile);
    setDraftFiles((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleNoteSave(id, currentNote) {
    const value =
      draftNotes[id] !== undefined ? draftNotes[id] : currentNote || "";
    onUpdateTeacherNote(id, value.trim());
  }

  if (assignments.length === 0) {
    return (
      <div className="empty-desk">
        <p>No assignments match this filter on your desk.</p>
      </div>
    );
  }

  return (
    <section className="cards-section">
      <div className="cards-grid">
        {assignments.map((item, index) => {
          const isSubmitted = item.status === "Submitted";
          const isEven = index % 2 === 0;
          const isEditing = editingId === item.id;
          const pendingFile = draftFiles[item.id];
          const noteValue =
            draftNotes[item.id] !== undefined
              ? draftNotes[item.id]
              : item.teacherNote || "";

          return (
            <div
              key={item.id}
              className={`card-stack ${
                isEven ? "stack-terracotta" : "stack-olive"
              }`}
            >
              {isEven && <span className="washi-tape top-left" />}
              {isEven && <span className="washi-tape bottom-right" />}

              <article
                className={`paper-card torn-paper ${
                  isEven ? "tilt-left" : "tilt-right"
                } ${isSubmitted ? "is-completed" : ""}`}
              >
                {isEditing ? (
                  <form
                    className="inline-edit-form"
                    onSubmit={(e) => saveEditing(e, item.id)}
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Title"
                      required
                    />
                    <div className="inline-edit-row">
                      <input
                        type="text"
                        value={editSubject}
                        onChange={(e) => setEditSubject(e.target.value)}
                        placeholder="Course / Subject"
                        required
                      />
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="inline-edit-actions">
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={cancelEditing}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="submit-btn">
                        Save
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="card-top">
                      <div>
                        <h3 className="card-title">
                          <span className="strike-text">{item.title}</span>
                        </h3>
                        <p className="card-subject">{item.subject}</p>
                      </div>
                      <div className="card-top-right">
                        <span
                          className={`status-pill ${
                            isSubmitted ? "pill-submitted" : "pill-pending"
                          }`}
                        >
                          {item.status}
                        </span>
                        {role === "Teacher" && (
                          <>
                            <button
                              type="button"
                              className="edit-card-btn"
                              onClick={() => startEditing(item)}
                              aria-label={`Edit ${item.title}`}
                              title="Edit assignment"
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              className="delete-card-btn"
                              onClick={() => onDeleteAssignment(item.id)}
                              aria-label={`Delete ${item.title}`}
                              title="Remove assignment"
                            >
                              ✕
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Attached File Info */}
                    {item.attachment ? (
                      <div className="attachment-box">
                        <span className="attachment-name">
                          📎 {item.attachment.name}
                          {item.attachment.sizeLabel
                            ? ` (${item.attachment.sizeLabel})`
                            : ""}
                        </span>
                        {item.attachment.previewUrl ? (
                          <a
                            href={item.attachment.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="attachment-link"
                          >
                            {role === "Teacher" ? "Check File" : "View File"}
                          </a>
                        ) : (
                          <span className="attachment-saved-tag">
                            Submitted file logged
                          </span>
                        )}
                      </div>
                    ) : (
                      role === "Teacher" && (
                        <p className="no-file-note">
                          No file uploaded yet by student.
                        </p>
                      )
                    )}

                    {/* Student Dashboard: Upload File & Submit */}
                    {role === "Student" && (
                      <div className="student-upload-box">
                        <input
                          type="file"
                          className="card-file-input"
                          onChange={(e) =>
                            handleCardFileSelect(item.id, e.target.files?.[0])
                          }
                        />
                        {pendingFile && (
                          <button
                            type="button"
                            className="upload-submit-btn"
                            onClick={() => handleCardSubmit(item.id)}
                          >
                            Upload & Submit ({pendingFile.name})
                          </button>
                        )}
                      </div>
                    )}

                    {/* Teacher Dashboard: Review Note */}
                    {role === "Teacher" && (
                      <div className="teacher-review-box">
                        <div className="teacher-review-row">
                          <input
                            type="text"
                            className="teacher-note-input"
                            value={noteValue}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            placeholder="Write feedback or verification note..."
                          />
                          <button
                            type="button"
                            className="note-save-btn"
                            onClick={() =>
                              handleNoteSave(item.id, item.teacherNote)
                            }
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}

                    {item.teacherNote && role === "Student" && (
                      <p className="student-feedback">
                        <strong>Teacher Feedback:</strong> {item.teacherNote}
                      </p>
                    )}

                    <div className="dashed-divider card-divider" />

                    <div className="card-bottom">
                      {role === "Teacher" ? (
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={isSubmitted}
                            onChange={() => onToggleStatus(item.id)}
                          />
                          <span className="custom-checkbox" />
                          <span>
                            {isSubmitted
                              ? "Status: Submitted (Click for Pending)"
                              : "Status: Pending (Click for Submitted)"}
                          </span>
                        </label>
                      ) : (
                        <span className="student-status-label">
                          {isSubmitted
                            ? "✓ Submitted for Review"
                            : "○ Awaiting Upload"}
                        </span>
                      )}
                      <span className="due-text">Due {item.dueDate}</span>
                    </div>
                  </>
                )}
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default AssignmentList;