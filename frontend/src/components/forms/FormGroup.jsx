export default function FormGroup({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  disabled,
  autoComplete,
  min,
  max,
  step,
  placeholder,
  size,
}) {
  const controlSize = size === "lg" ? "form-control-lg" : "";
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-medium text-secondary">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        className={`form-control ${controlSize} ${error ? "is-invalid" : ""}`.trim()}
        value={value}
        onChange={onChange}
        disabled={disabled}
        autoComplete={autoComplete}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
      />
      {error ? <div className="invalid-feedback">{error}</div> : null}
    </div>
  );
}
