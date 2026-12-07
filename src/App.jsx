import { useState, useEffect } from "react";
import "./App.css";
import { initialAssignments } from "./data/assignments";
import AssignmentForm from "./components/AssignmentForm";
import AssignmentList from "./components/AssignmentList";
import LoginPanel from "./components/LoginPanel";

const STORAGE_KEY = "studyDeskAssignments";
const SESSION_KEY = "studyDeskSessionUser";

function serializeAssignments(list) {
  return list.map((item) => ({
    ...item,
    attachment: item.attachment
      ? {
          name: item.attachment.name,
          sizeLabel: item.attachment.sizeLabel || "",
          uploadedAt: item.attachment.uploadedAt || "",
        }
      : null,
  }));
}

function App() {
  const [sessionUser, setSessionUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(SESSION_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [assignments, setAssignments] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialAssignments;
    } catch {
      return initialAssignments;
    }
  });

  const [filter, setFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All Subjects");
  const [sortOrder, setSortOrder] = useState("newest");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [pageOffset, setPageOffset] = useState(0);

  useEffect(() => {
    try {
      if (sessionUser) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [sessionUser]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(serializeAssignments(assignments))
      );
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, [assignments]);

  function handleLoginSuccess(user) {
    setSessionUser(user);
    setFilter("All");
    setSubjectFilter("All Subjects");
    setIsDrawerOpen(false);
    setPageOffset(0);
  }

  function handleLogout() {
    setSessionUser(null);
    setIsDrawerOpen(false);
  }

  function handleAddAssignment(newAssignment) {
    setAssignments((prev) => [newAssignment, ...prev]);
    setPageOffset(0);
  }

  function handleToggleStatus(id) {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "Pending" ? "Submitted" : "Pending",
            }
          : item
      )
    );
  }

  function handleSubmitFile(id, fileMeta) {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              attachment: fileMeta,
              status: "Submitted",
            }
          : item
      )
    );
  }

  function handleUpdateTeacherNote(id, noteText) {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              teacherNote: noteText,
            }
          : item
      )
    );
  }

  function handleEditAssignment(id, updatedFields) {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...updatedFields } : item
      )
    );
  }

  function handleDeleteAssignment(id) {
    setAssignments((prev) => prev.filter((item) => item.id !== id));
    setPageOffset(0);
  }

  const role = sessionUser?.role || "Student";
  const totalCount = assignments.length;
  const completedCount = assignments.filter(
    (a) => a.status === "Submitted"
  ).length;
  const pendingCount = totalCount - completedCount;
  const uploadedFilesCount = assignments.filter((a) => a.attachment).length;
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const subjects = [
    "All Subjects",
    ...new Set(assignments.map((item) => item.subject)),
  ];

  const todayStr = new Date().toISOString().split("T")[0];

  const filteredAssignments = assignments
    .filter((item) => {
      const matchesStatus =
        filter === "All" ||
        (filter === "Pending" && item.status === "Pending") ||
        (filter === "In Progress" && item.status === "Pending") ||
        (filter === "Submitted" && item.status === "Submitted") ||
        (filter === "Completed" && item.status === "Submitted") ||
        (filter === "Upcoming" &&
          item.status === "Pending" &&
          item.dueDate >= todayStr);

      const matchesSubject =
        subjectFilter === "All Subjects" || item.subject === subjectFilter;

      return matchesStatus && matchesSubject;
    })
    .sort((a, b) => {
      if (sortOrder === "due-asc") {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortOrder === "due-desc") {
        return b.dueDate.localeCompare(a.dueDate);
      }
      return 0;
    });

  const visibleAssignments =
    pageOffset > 0
      ? [
          ...filteredAssignments.slice(pageOffset),
          ...filteredAssignments.slice(0, pageOffset),
        ]
      : filteredAssignments;

  function handlePrev() {
    if (filteredAssignments.length <= 1) return;
    setPageOffset(
      (prev) => (prev - 1 + filteredAssignments.length) % filteredAssignments.length
    );
  }

  function handleNext() {
    if (filteredAssignments.length <= 1) return;
    setPageOffset((prev) => (prev + 1) % filteredAssignments.length);
  }

  return (
    <div className="desk-wrapper">
      <main className="planner-sheet">
        <header className="planner-header">
          <div>
            <h1 className="planner-title">
              My Assignment Portal <span className="botanical-icon">🌿</span>
            </h1>
            <p className="role-subtitle">
              {!sessionUser
                ? "Please sign in with Student or Teacher credentials to view your dashboard."
                : role === "Student"
                ? `Signed in as ${sessionUser.name} — Upload assignment files and track submissions.`
                : `Signed in as ${sessionUser.name} — Check submissions (${uploadedFilesCount} file(s) attached) and toggle status.`}
            </p>
          </div>

          {sessionUser && (
            <div className="session-bar">
              <span className="session-badge">{role} Dashboard</span>
              <button
                type="button"
                className="logout-btn"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </div>
          )}
        </header>

        {!sessionUser ? (
          <LoginPanel onLoginSuccess={handleLoginSuccess} />
        ) : (
          <>
            <section className="summary-row">
              <div className="summary-paper-card torn-summary">
                <span className="washi-tape top-left-sm" />
                <div className="summary-top">
                  <span className="summary-label">Total Assignments</span>
                  <span className="summary-number">{totalCount}</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
                <span className="progress-caption">
                  {completionPercent}% submitted ({uploadedFilesCount} files
                  uploaded)
                </span>
              </div>

              <div className="summary-badge badge-olive torn-badge">
                <span className="badge-title">Pending</span>
                <span className="badge-count">{pendingCount}</span>
              </div>

              <div className="summary-badge badge-terracotta torn-badge">
                <span className="badge-title">Submitted</span>
                <span className="badge-count">{completedCount}</span>
              </div>
            </section>

            <div className="dashed-divider" />

            <section className="controls-bar">
              <div className="filter-pills">
                {["All", "Pending", "Submitted", "Upcoming"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`pill-btn ${filter === tab ? "active-pill" : ""}`}
                    onClick={() => {
                      setFilter(tab);
                      setPageOffset(0);
                    }}
                  >
                    {tab}
                  </button>
                ))}

                <select
                  className="subject-select"
                  value={subjectFilter}
                  onChange={(e) => {
                    setSubjectFilter(e.target.value);
                    setPageOffset(0);
                  }}
                  aria-label="Filter by course or subject"
                >
                  {subjects.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>

                <select
                  className="subject-select"
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value);
                    setPageOffset(0);
                  }}
                  aria-label="Sort assignments"
                >
                  <option value="newest">Sort: Default</option>
                  <option value="due-asc">Due: Earliest First</option>
                  <option value="due-desc">Due: Latest First</option>
                </select>
              </div>

              <button
                type="button"
                className="new-assignment-btn"
                onClick={() => setIsDrawerOpen((prev) => !prev)}
              >
                {isDrawerOpen
                  ? "− Close Panel"
                  : role === "Student"
                  ? "+ Upload Assignment"
                  : "+ Create Assignment"}
              </button>
            </section>

            {isDrawerOpen && (
              <AssignmentForm
                role={role}
                onAddAssignment={handleAddAssignment}
                onClose={() => setIsDrawerOpen(false)}
              />
            )}

            <div className="section-header-row">
              <h2 className="section-heading">
                {role === "Student"
                  ? "Student Upload Desk"
                  : "Teacher Review & Status Desk"}
              </h2>
              <div className="carousel-arrows">
                <button
                  type="button"
                  className="arrow-btn"
                  onClick={handlePrev}
                  aria-label="Previous assignments"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="arrow-btn"
                  onClick={handleNext}
                  aria-label="Next assignments"
                >
                  ›
                </button>
              </div>
            </div>

            <AssignmentList
              role={role}
              assignments={visibleAssignments}
              onToggleStatus={handleToggleStatus}
              onSubmitFile={handleSubmitFile}
              onUpdateTeacherNote={handleUpdateTeacherNote}
              onEditAssignment={handleEditAssignment}
              onDeleteAssignment={handleDeleteAssignment}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;