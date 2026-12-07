import { useState } from "react";

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AssignmentForm({ onAddAssignment, onClose, role = "Student" }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("Pending");
  const [attachment, setAttachment] = useState(null);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    setAttachment({
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      previewUrl: URL.createObjectURL(file),
      uploadedAt: new Date().toLocaleString(),
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !subject.trim() || !dueDate) return;

    const finalStatus = role === "Student" && attachment ? "Submitted" : status;

    onAddAssignment({
      id: Date.now(),
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      status: finalStatus,
      attachment: role === "Student" ? attachment : null,
      teacherNote: "",
    });

    setTitle("");
    setSubject("");
    setDueDate("");
    setStatus("Pending");
    setAttachment(null);
    onClose();
  }

  return (
    <div className="drawer-card">
      <div className="drawer-header">
        <h3>
          {role === "Teacher" ? "Create Assignment Task" : "Submit Assignment"}
        </h3>
        <button type="button" className="close-btn" onClick={onClose}>
          ✕
        </button>
      </div>
      <form onSubmit={handleSubmit} className="study-form">
        <div className="form-group">
          <label>Assignment Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. React Hooks Lab"
            required
          />
        </div>
        <div className="form-group">
          <label>Course / Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Web Development"
            required
          />
        </div>
        <div className="form-group">
          <label>Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        {role === "Teacher" ? (
          <div className="form-group">
            <label>Initial Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Pending">Pending</option>
              <option value="Submitted">Submitted</option>
            </select>
          </div>
        ) : (
          <div className="form-group">
            <label>Upload File</label>
            <input
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.png,.jpg,.jpeg"
            />
            {attachment && (
              <span className="file-meta-hint">
                Ready: <strong>{attachment.name}</strong> ({attachment.sizeLabel})
              </span>
            )}
          </div>
        )}

        <div className="form-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="submit-btn">
            {role === "Teacher" ? "Publish Task" : "Upload & Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AssignmentForm;