import { useState } from "react";
import { Link } from "react-router-dom";
import FormGroup from "../components/forms/FormGroup.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAsyncAction } from "../hooks/useAsyncAction.js";
import { signup } from "../services/api.js";
import { getApiErrorMessage } from "../utils/apiError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(name, email, password) {
  const errors = {};
  if (!name.trim()) {
    errors.name = "Please enter your name.";
  }
  if (!email.trim()) {
    errors.email = "Please enter your email.";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Use a valid email format (e.g. name@example.com).";
  }
  if (!password) {
    errors.password = "Please choose a password.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }
  return errors;
}

export default function Register() {
  const toast = useToast();
  const { run, pending } = useAsyncAction();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  function runValidation() {
    const next = validate(name, email, password);
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    if (!runValidation()) return;

    try {
      const data = await run(() =>
        signup({
          name: name.trim(),
          email: email.trim(),
          password,
        })
      );
      const msg = data.message || "Account created. You can sign in now.";
      toast.success(msg);
      setName("");
      setEmail("");
      setPassword("");
      setTouched({});
    } catch (err) {
      const msg = getApiErrorMessage(err);
      toast.error(msg);
    }
  }

  return (
    <div className="page-auth">
      <div className="auth-card">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtext">
          Join Khana Khazana to book tables and track reservations.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <FormGroup
            id="register-name"
            label="Full name"
            type="text"
            size="lg"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={touched.name ? errors.name : ""}
            autoComplete="name"
          />
          <FormGroup
            id="register-email"
            label="Email address"
            type="email"
            size="lg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={touched.email ? errors.email : ""}
            autoComplete="email"
          />
          <FormGroup
            id="register-password"
            label="Password"
            type="password"
            size="lg"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={touched.password ? errors.password : ""}
            autoComplete="new-password"
          />
          <button
            type="submit"
            className="auth-btn d-inline-flex align-items-center justify-content-center gap-2 mt-2"
            disabled={pending}
          >
            {pending ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden
                />
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>
        
        <p className="text-center small mt-4 mb-0">
          Already registered?{" "}
          <Link to="/login" className="auth-link fw-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
