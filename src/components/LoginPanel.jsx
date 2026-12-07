import { useState } from "react";

const DEMO_USERS = {
  Student: {
    email: "student@studydesk.edu",
    password: "student123",
    name: "Aarav Sharma (Student)",
  },
  Teacher: {
    email: "teacher@studydesk.edu",
    password: "teacher123",
    name: "Prof. Meera Nair (Teacher)",
  },
};

function LoginPanel({ onLoginSuccess }) {
  const [selectedRole, setSelectedRole] = useState("Student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function handleRoleSelect(role) {
    setSelectedRole(role);
    setErrorMsg("");
  }

  function handleFillDemo() {
    const creds = DEMO_USERS[selectedRole];
    setEmail(creds.email);
    setPassword(creds.password);
    setErrorMsg("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const expected = DEMO_USERS[selectedRole];
    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail === expected.email && password === expected.password) {
      setErrorMsg("");
      onLoginSuccess({
        role: selectedRole,
        email: expected.email,
        name: expected.name,
      });
    } else {
      setErrorMsg(
        `Invalid ${selectedRole} credentials. Use the ${selectedRole} demo ID and password shown below.`
      );
    }
  }

  return (
    <section className="login-desk-card torn-paper">
      <span className="washi-tape top-left" />
      <h2 className="login-heading">Dashboard Sign In</h2>
      <p className="login-subtext">
        Sign in with your Student or Teacher credentials to access your desk.
      </p>

      <div className="login-role-tabs" role="group" aria-label="Select login role">
        {["Student", "Teacher"].map((roleOption) => (
          <button
            key={roleOption}
            type="button"
            className={`login-role-btn ${
              selectedRole === roleOption ? "active-login-role" : ""
            }`}
            onClick={() => handleRoleSelect(roleOption)}
          >
            {roleOption} Login
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="login-form">
        <div className="form-group">
          <label htmlFor="login-email">{selectedRole} Email / ID</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={DEMO_USERS[selectedRole].email}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </div>

        {errorMsg && <p className="login-error">{errorMsg}</p>}

        <div className="login-actions">
          <button
            type="button"
            className="demo-fill-btn"
            onClick={handleFillDemo}
          >
            Fill {selectedRole} Demo
          </button>
          <button type="submit" className="submit-btn">
            Sign In to {selectedRole} Desk
          </button>
        </div>
      </form>

      <div className="dashed-divider card-divider" />

      <div className="demo-creds-box">
        <p className="demo-creds-title">Sample Credentials:</p>
        <p className="demo-creds-line">
          <strong>Student:</strong> student@studydesk.edu /{" "}
          <code>student123</code>
        </p>
        <p className="demo-creds-line">
          <strong>Teacher:</strong> teacher@studydesk.edu /{" "}
          <code>teacher123</code>
        </p>
      </div>
    </section>
  );
}

export default LoginPanel;