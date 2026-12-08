

import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3000/api";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [assignments, setAssignments] = useState([]);
  const [assignmentSearch, setAssignmentSearch] = useState("");
  const [adminAssignmentSearch, setAdminAssignmentSearch] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [pendingAssignments, setPendingAssignments] = useState([]);
  const [adminPage, setAdminPage] = useState("dashboard");
const [submissionsLoading, setSubmissionsLoading] = useState(false);
const [stats, setStats] = useState(null);
const [statsLoading, setStatsLoading] = useState(false);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
const [adminTitle, setAdminTitle] = useState("");
const [adminDescription, setAdminDescription] = useState("");
const [adminTimeLimit, setAdminTimeLimit] = useState(60);
const [creatingAssignment, setCreatingAssignment] = useState(false);
const [editingAssignment, setEditingAssignment] = useState(null);
const [editTitle, setEditTitle] = useState("");
const [editDescription, setEditDescription] = useState("");
const [editTimeLimit, setEditTimeLimit] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
const [submissionLoading, setSubmissionLoading] = useState(false);
  const [activeAttempt, setActiveAttempt] = useState(null);
const [startingAssignment, setStartingAssignment] = useState(false);
const [answer, setAnswer] = useState("");
const [answerLink, setAnswerLink] = useState("");
const [submitting, setSubmitting] = useState(false);
const [timeLeft, setTimeLeft] = useState(0);
  async function fetchAssignments(authToken) {
    setAssignmentsLoading(true);

    try {
      const response = await fetch(`${API_URL}/assignments`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const result = await response.json();
      console.log("Assignments received:", result.assignments);
      if (!response.ok) {
        throw new Error(result.error || "Could not load assignments");
      }

      setAssignments(result.assignments);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setAssignmentsLoading(false);
    }
  }
  async function fetchStats(authToken) {
  setStatsLoading(true);

  try {
    const response = await fetch(`${API_URL}/assignments/stats`, {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to fetch statistics");
    }

    setStats(result.stats);
  } catch (error) {
    setMessage(error.message);
  } finally {
    setStatsLoading(false);
  }
}
  async function fetchSubmissions(authToken) {
  setSubmissionsLoading(true);

  try {
    const response = await fetch(`${API_URL}/assignments/submissions`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to fetch submissions");
    }

    setSubmissions(result.submissions);
  } catch (error) {
    setMessage(error.message);
  } finally {
    setSubmissionsLoading(false);
  }
}
async function fetchPendingAssignments(authToken) {
  try {
    const response = await fetch(`${API_URL}/assignments/pending`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to fetch pending assignments");
    }

    setPendingAssignments(result.pending);
  } catch (error) {
    console.error("Pending assignments error:", error.message);
  }
}
  async function createAssignment(event) {
  event.preventDefault();

  if (!adminTitle.trim() || !adminDescription.trim()) {
    setMessage("Please enter the title and description.");
    return;
  }

  setCreatingAssignment(true);
  setMessage("");

  try {
    const response = await fetch(`${API_URL}/assignments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: adminTitle,
        description: adminDescription,
        time_limit_minutes: Number(adminTimeLimit),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to create assignment");
    }

    setMessage("Assignment created successfully!");

    setAdminTitle("");
    setAdminDescription("");
    setAdminTimeLimit(60);

    await fetchAssignments(token);
    await fetchStats(token);
  } catch (error) {
    setMessage(error.message);
  } finally {
    setCreatingAssignment(false);
  }
}

async function updateAssignment(event) {
  event.preventDefault();

  if (!editTitle.trim() || !editDescription.trim()) {
    setMessage("Please enter the title and description.");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/assignments/${editingAssignment.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          time_limit_minutes: Number(editTimeLimit),
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to update assignment");
    }

    setMessage("Assignment updated successfully!");
    setEditingAssignment(null);

    await fetchAssignments(token);
    await fetchStats(token);
  } catch (error) {
    setMessage(error.message);
  }
}

async function deleteAssignment(assignmentId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this assignment?"
  );

  if (!confirmed) {
    return;
  }
  console.log("Deleting assignment ID:", assignmentId);

  try {
    const response = await fetch(
      `${API_URL}/assignments/${assignmentId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to delete assignment");
    }

    setMessage("Assignment deleted successfully!");

    await fetchAssignments(token);
    await fetchStats(token);
    await fetchSubmissions(token);
    await fetchPendingAssignments(token);
  } catch (error) {
    setMessage(error.message);
  }
}


    async function startAssignment() {
    try {
      setStartingAssignment(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/assignments/${selectedAssignment.id}/attempts`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to start assignment");
      }

      setActiveAttempt(result.attempt);
      setMessage("Assignment started successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setStartingAssignment(false);
    }
  }
  async function viewMySubmission(assignment) {
  try {
    setSubmissionLoading(true);
    setMessage("");

    const response = await fetch(
      `${API_URL}/attempts/${assignment.attempt_id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to fetch your submission");
    }

    setSelectedSubmission({
      ...result.attempt,
      assignment_title: assignment.title,
    });
  } catch (error) {
    setMessage(error.message);
  } finally {
    setSubmissionLoading(false);
  }
}
  useEffect(() => {
    if (token) {
      fetchAssignments(token);
    }
  }, []);
  useEffect(() => {
  if (token && user?.role === "admin") {
    fetchSubmissions(token);
    fetchStats(token);
    fetchPendingAssignments(token);
  }
}, [token, user]);
 
useEffect(() => {
  if (
    !activeAttempt ||
    !activeAttempt.deadline ||
    activeAttempt.status === "submitted"
  ) {
    return;
  }

  function updateTimer() {
    const deadline = new Date(activeAttempt.deadline).getTime();
    const currentTime = Date.now();

    const remainingSeconds = Math.max(
      0,
      Math.floor((deadline - currentTime) / 1000)
    );

    setTimeLeft(remainingSeconds);

    if (remainingSeconds <= 0) {
      clearInterval(timer);
       setActiveAttempt(null);
  setMessage("Time is up! Returning to dashboard.");
    }
  }

  const timer = setInterval(updateTimer, 1000);

  updateTimer();

  return () => clearInterval(timer);
}, [activeAttempt]);


  
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    const endpoint = isLogin ? "login" : "register";

    const data = isLogin
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Something went wrong");
      }

      if (isLogin) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));

        setToken(result.token);
        console.log("Logged in user:", result.user);
        setUser(result.user);

        await fetchAssignments(result.token);
      } else {
        setMessage("Registration successful! Please log in.");
        setIsLogin(true);
        setName("");
        setPassword("");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setAssignments([]);
    setMessage("");
    setEmail("");
    setPassword("");
  }
  async function handleSubmitAssignment() {
  if (!answer.trim() || !answerLink.trim()) {
    setMessage("Please provide your answer and answer link.");
    return;
  }

  setSubmitting(true);
  setMessage("");

  try {
    const response = await fetch(
      `${API_URL}/assignments/${selectedAssignment.id}/attempts/${activeAttempt.id}/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          answer: answer,
          answer_link: answerLink,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Submission failed");
    }

    setMessage(
      `Assignment submitted successfully! Your score: ${result.attempt.score}/3`
    );

    setActiveAttempt({
      ...activeAttempt,
      status: "submitted",
    });
    await fetchAssignments(token);

  } catch (error) {
    setMessage(error.message);
  } finally {
    setSubmitting(false);
  }
}

function backToDashboard() {
  setActiveAttempt(null);
  setSelectedAssignment(null);
  setAnswer("");
  setAnswerLink("");
  setTimeLeft(0);
  setMessage("");

  fetchAssignments(token);
}

  if (user && token) {
  if (user.role === "admin") {
    if (adminPage === "submissions") {
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Student Submissions</h1>

        <button
          type="button"
           className="logout-button"
          onClick={() => setAdminPage("dashboard")}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-main">
        {submissionsLoading ? (
          <p>Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p>No student submissions yet.</p>
        ) : (
          submissions.map((submission) => (
            <div
              className="assignment-card"
              key={submission.attempt_id}
            >
              <h3>{submission.assignment_title}</h3>
              <p>Student: {submission.student_name}</p>
              <p>Email: {submission.student_email}</p>
              <p>Score: {submission.score} / 3</p>
              <p>Answer: {submission.answer}</p>

              <p>
                Answer Link:{" "}
                <a
                  href={submission.answer_link}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Submission
                </a>
              </p>

              <p>
                Submitted:{" "}
                {new Date(submission.submitted_at).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </main>
    </div>
  );
}
    if (adminPage === "pending") {
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Pending Assignments</h1>
        <button
          type="button"
           className="logout-button"
          onClick={() => setAdminPage("dashboard")}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-main">
        {pendingAssignments.length === 0 ? (
          <p>No pending assignments.</p>
        ) : (
          pendingAssignments.map((item, index) => (
            <div className="pending-assignment-card" key={index}>
              <h3>{item.assignment_title}</h3>
              <p>Student: {item.student_name}</p>
              <p>Email: {item.student_email}</p>
            </div>
          ))
        )}
      </main>
    </div>
  );
}
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <div className="dashboard-brand">
            <div className="brand-icon">A</div>
            <h1>AssignMate</h1>
          </div>

          <div>
  <span>Admin: {user.name}</span>

  <button
    type="button"
    className="logout-button"
    onClick={handleLogout}
  >
    Logout
  </button>
</div>
        </header>

        <main className="dashboard-main">
         
          <h2>Admin Dashboard</h2>
          <p>Create and manage student assignments.</p>

<div className="admin-page-buttons">
  <button
    type="button"
    className="admin-page-button"
    onClick={() => setAdminPage("pending")}
  >
    <span className="admin-page-button-text">
      <strong>Pending Assignments</strong>
      <small>View students who haven't submitted</small>
    </span>
    <span className="admin-page-arrow">→</span>
  </button>

  <button
    type="button"
    className="admin-page-button"
    onClick={() => setAdminPage("submissions")}
  >
    <span className="admin-page-button-text">
      <strong>Student Submissions</strong>
      <small>Review submitted assignments</small>
    </span>
    <span className="admin-page-arrow">→</span>
  </button>
</div>

          <div className="stats-grid">
  {statsLoading ? (
    <p>Loading statistics...</p>
  ) : stats ? (
    <>
      <div className="stat-card">
        <h3>Total Assignments</h3>
        <p>{stats.total_assignments}</p>
      </div>

      <div className="stat-card">
        <h3>Total Students</h3>
        <p>{stats.total_students}</p>
      </div>

      <div className="stat-card">
        <h3>Total Submissions</h3>
        <p>{stats.total_submissions}</p>
      </div>

      <div className="stat-card">
        <h3>Average Score</h3>
        <p>{Number(stats.average_score).toFixed(1)} / 3</p>
      </div>
    </>
  ) : (
    <p>Statistics are not available.</p>
  )}
</div>
          <form className="admin-form" onSubmit={createAssignment}>
            <h3>Create Assignment</h3>

            <label>Assignment Title</label>
            <input
              type="text"
              value={adminTitle}
              onChange={(e) => setAdminTitle(e.target.value)}
              placeholder="Enter assignment title"
              required
            />

            <label>Description</label>
            <textarea
              value={adminDescription}
              onChange={(e) => setAdminDescription(e.target.value)}
              placeholder="Enter assignment instructions"
              required
            />

            <label>Time Limit (minutes)</label>
            <input
              type="number"
              min="1"
              value={adminTimeLimit}
              onChange={(e) => setAdminTimeLimit(e.target.value)}
              required
            />

            <button type="submit" disabled={creatingAssignment}>
              {creatingAssignment ? "Creating..." : "Create Assignment"}
            </button>
          </form>

          {message && <p>{message}</p>}
<h3>Existing Assignments</h3>
<input
  type="text"
  className="admin-assignment-search"
  placeholder="Search assignments by title..."
  value={adminAssignmentSearch}
  onChange={(e) => setAdminAssignmentSearch(e.target.value)}
/>
 
<section className="admin-assignment-list">

  {assignments.length === 0 ? (
    <p>No assignments created yet.</p>
  ) : (
    <>
      {assignments.filter((assignment) =>
        assignment.title
          .toLowerCase()
          .includes(adminAssignmentSearch.toLowerCase())
      ).length === 0 ? (
        <p>No assignments found.</p>
      ) : (
        assignments
          .filter((assignment) =>
            assignment.title
              .toLowerCase()
              .includes(adminAssignmentSearch.toLowerCase())
          )
          .map((assignment) => (
            <div key={assignment.id} className="assignment-card">
              <h4>{assignment.title}</h4>
              <p>{assignment.description}</p>
              <p>
                Time Limit: {assignment.time_limit_minutes} minutes
              </p>

              <button
                type="button"
                 className="edit-assignment-btn"
                onClick={() => {
                  setEditingAssignment(assignment);
                  setEditTitle(assignment.title);
                  setEditDescription(assignment.description);
                  setEditTimeLimit(assignment.time_limit_minutes);
                }}
              >
                Edit Assignment
              </button>

              <button
                type="button"
                className="delete-assignment-btn"
                onClick={() => deleteAssignment(assignment.id)}
              >
                Delete Assignment
              </button>
            </div>
          ))
      )}
    </>
  )}

</section>


{editingAssignment && (
  <div className="edit-modal-overlay">
    <form className="edit-modal" onSubmit={updateAssignment}>
      <h2>Edit Assignment</h2>
      <p>Update the assignment details below.</p>

      <label>Assignment Title</label>
      <input
        type="text"
        value={editTitle}
        onChange={(e) => setEditTitle(e.target.value)}
        required
      />

      <label>Description</label>
      <textarea
        rows="5"
        value={editDescription}
        onChange={(e) => setEditDescription(e.target.value)}
        required
      />

      <label>Time Limit (minutes)</label>
      <input
        type="number"
        min="1"
        value={editTimeLimit}
        onChange={(e) => setEditTimeLimit(e.target.value)}
        required
      />

      <div className="edit-modal-actions">
        <button type="submit">Save Changes</button>

        <button
          type="button"
          onClick={() => setEditingAssignment(null)}
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
)}
  


        </main>
      </div>
    );
  }
  if (selectedSubmission) {
  return (
    <div className="dashboard-container">
      <h2>My Submission</h2>

      <div className="assignment-card">
        <h3>{selectedSubmission.assignment_title}</h3>

        <p>
          <strong>My Answer:</strong>
        </p>
        <p>{selectedSubmission.answer || "No answer provided"}</p>

        <p>
          <strong>Answer Link:</strong>
        </p>
        {selectedSubmission.answer_link ? (
          <a
            href={selectedSubmission.answer_link}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Submitted Link
          </a>
        ) : (
          <p>No link provided</p>
        )}

        <p>
          <strong>Status:</strong> {selectedSubmission.status}
        </p>

        <p>
          <strong>Score:</strong>{" "}
          {selectedSubmission.score ?? "Not evaluated"}
        </p>

        <p>
          <strong>Submitted At:</strong>{" "}
          {selectedSubmission.submitted_at
            ? new Date(selectedSubmission.submitted_at).toLocaleString()
            : "Not available"}
        </p>

        <button
          type="button"
          className="logout-button"
          onClick={() => {
            setSelectedSubmission(null);
            setMessage("");
            fetchAssignments(token);
          }}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
  if (activeAttempt && selectedAssignment) {
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <div className="brand-icon">A</div>
          <h1>AssignMate</h1>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="assignment-details">
          <h2>{selectedAssignment.title}</h2>

          <p>{selectedAssignment.description}</p>

          <h3>Assignment Attempt</h3>
          
{activeAttempt.status !== "submitted" && (
  <div className="timer">
    <h2>
      Time Remaining:{" "}
      {Math.floor(timeLeft / 60).toString().padStart(2, "0")}:
      {(timeLeft % 60).toString().padStart(2, "0")}
    </h2>
  </div>
)}

          <p>
            Attempt ID: {activeAttempt.id}
          </p>

          <p>
            Status: {activeAttempt.status}
          </p>

          <p>
            Deadline: {new Date(activeAttempt.deadline).toLocaleString()}
          </p>

          <textarea
  placeholder="Write your assignment answer here..."
  rows="8"
  value={answer}
  onChange={(event) => setAnswer(event.target.value)}
/>

          <input
  type="url"
  placeholder="Enter your answer link"
  value={answerLink}
  onChange={(event) => setAnswerLink(event.target.value)}
/>

          <button
  className="assignment-button"
  onClick={handleSubmitAssignment}
  disabled={submitting || activeAttempt.status !== "in_progress"}
>
  {submitting ? "Submitting..." : "Submit Assignment"}
</button>
{message && (
  <p className="dashboard-message">{message}</p>
)}

{activeAttempt.status === "submitted" && (
  <button
    type="button"
    className="logout-button"
    onClick={backToDashboard}
  >
    Back to dashboard
  </button>
)}

        </div>
      </main>
    </div>
  );
}
  if (selectedAssignment) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <div className="dashboard-brand">
            <div className="brand-icon">A</div>
            <h1>AssignMate</h1>
          </div>

          <button
            className="logout-button"
            onClick={() => setSelectedAssignment(null)}
          >
            Back to dashboard
          </button>
        </header>

        <main className="dashboard-main">
          <div className="assignment-details">
            <h2>{selectedAssignment.title}</h2>

            <p>{selectedAssignment.description}</p>

            <p>
              Time limit: {selectedAssignment.time_limit_minutes} minutes
            </p>

           <button
  className="assignment-button"
  onClick={startAssignment}
  disabled={startingAssignment}
>
  {startingAssignment ? "Starting..." : "Start assignment"}
</button>

            {message && (
              <p className="dashboard-message">{message}</p>
            )}
          </div>
        </main>
      </div>
    );
  }

    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <div className="dashboard-brand">
            <div className="brand-icon">A</div>
            <h1>AssignMate</h1>
          </div>

          <div className="admin-profile">
  <span className="admin-name">{user.name}</span>

  <button
    type="button"
    className="assignment-button"
    onClick={handleLogout}
  >
    Logout
  </button>
</div>
        </header>

        <main className="dashboard-main">
          <div className="welcome-section">
            <h2>Welcome back, {user.name}!</h2>
            <p>Here are your assignments.</p>
          </div>

          <div className="dashboard-stats">
            <div className="stat-card">
              <span>Total assignments</span>
              <h3>{assignments.length}</h3>
            </div>

            <div className="stat-card">
              <span>Your role</span>
              <h3>{user.role}</h3>
            </div>
          </div>

          <section className="assignments-section">
            <h2>My Assignments</h2>

            {assignmentsLoading && <p>Loading assignments...</p>}

            {!assignmentsLoading && assignments.length === 0 && (
              <div className="empty-state">
                <h3>No assignments yet</h3>
                <p>Your assignments will appear here when an admin creates them.</p>
              </div>
            )}

            <div className="assignment-list">
              <div className="assignment-search-container">
  <input
    type="text"
    className="assignment-search"
    placeholder="Search assignments by title..."
    value={assignmentSearch}
    onChange={(e) => setAssignmentSearch(e.target.value)}
  />

  {assignmentSearch && (
    <button
      type="button"
      className="clear-search-btn"
      onClick={() => setAssignmentSearch("")}
    >
      ×
    </button>
  )}
</div>
<p className="assignment-count">
  {assignments.filter((assignment) =>
    assignment.title
      .toLowerCase()
      .includes(assignmentSearch.toLowerCase())
  ).length}{" "}
  {assignments.filter((assignment) =>
    assignment.title
      .toLowerCase()
      .includes(assignmentSearch.toLowerCase())
  ).length === 1
    ? "assignment found"
    : "assignments found"}
</p>
          {assignments.filter((assignment) =>
  assignment.title
    .toLowerCase()
    .includes(assignmentSearch.toLowerCase())
).length === 0 ? (
  <p className="no-assignments-message">
    No assignments found.
  </p>
) : (
  assignments
    .filter((assignment) =>
      assignment.title
        .toLowerCase()
        .includes(assignmentSearch.toLowerCase())
    )
    .map((assignment) => (
      <article className="assignment-card" key={assignment.id}>
        <div>
          <h3>{assignment.title}</h3>
          <p>{assignment.description}</p>
          <span className="time-label">
            Time limit: {assignment.time_limit_minutes} minutes
          </span>
        </div>

       {assignment.submission_status === "Submitted" ? (
  <button
    type="button"
    className="assignment-button"
    onClick={() => viewMySubmission(assignment)}
    disabled={submissionLoading}
  >
    {submissionLoading ? "Loading..." : "View My Submission"}
  </button>
) : (
  <button
    type="button"
    className="assignment-button"
    onClick={() => setSelectedAssignment(assignment)}
  >
    View assignment
  </button>
)}
      </article>
    ))
)}
            </div>

            {message && <p className="dashboard-message">{message}</p>}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="login-card">
        <div className="brand">
          <div className="brand-icon">A</div>
          <h1>AssignMate</h1>
        </div>

        <p className="subtitle">
          Your assignments, organized in one place.
        </p>

        <div className="form-heading">
          <h2>{isLogin ? "Welcome back!" : "Create an account"}</h2>
          <p>
            {isLogin
              ? "Sign in to continue to your dashboard."
              : "Register as a student to get started."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>

          {message && <p className="message">{message}</p>}

          <button className="submit-button" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
              ? "Sign in"
              : "Create account"}
          </button>
        </form>

        <p className="switch-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button
            type="button"
            className="switch-button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
          >
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </p>

        <p className="footer-text">
          Student Assignment Management System
        </p>
      </div>
    </div>
  );
}

export default App;
