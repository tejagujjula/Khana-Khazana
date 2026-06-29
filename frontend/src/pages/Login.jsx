import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import FormGroup from "../components/forms/FormGroup.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAsyncAction } from "../hooks/useAsyncAction.js";
import { login } from "../services/api.js";
import { getApiErrorMessage } from "../utils/apiError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email, password) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Please enter your email.";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Use a valid email format (e.g. name@example.com).";
  }
  if (!password) {
    errors.password = "Please enter your password.";
  }
  return errors;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, signIn } = useAuth();
  const toast = useToast();
  const { run, pending } = useAsyncAction();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const from = location.state?.from || "/booking";

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  function runValidation() {
    const next = validate(email, password);
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!runValidation()) return;

    try {
      const data = await run(() =>
        login({
          email: email.trim(),
          password,
        })
      );
      if (data.token) {
        signIn(data.token, data.user?.role);
      }
      toast.success("Signed in successfully.");
      navigate(from, { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      toast.error(msg);
    }
  }

  return (
    <div className="page-auth">
      <div className="auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtext">
          Sign in with your email and password to manage bookings.
        </p>
        
        <form onSubmit={handleSubmit} noValidate>
          <FormGroup
            id="login-email"
            label="Email address"
            type="email"
            size="lg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={touched.email ? errors.email : ""}
            autoComplete="email"
          />
          <FormGroup
            id="login-password"
            label="Password"
            type="password"
            size="lg"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={touched.password ? errors.password : ""}
            autoComplete="current-password"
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
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>
        
        <p className="text-center small mt-4 mb-0">
          No account?{" "}
          <Link to="/register" className="auth-link fw-semibold">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
