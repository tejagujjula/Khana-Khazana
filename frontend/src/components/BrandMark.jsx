import { APP_NAME } from "../utils/constants.js";

/** Monogram + app name for navbar and marketing surfaces. */
export default function BrandMark({ showName = true, monogramClassName = "" }) {
  return (
    <span className="d-flex align-items-center gap-2">
      <span
        className={`rounded-3 bg-warning fw-bold d-inline-flex align-items-center justify-content-center shadow-sm ${monogramClassName}`}
        style={{ minWidth: "2.25rem", height: "2.25rem", fontSize: "0.8rem", color: "#000" }}
        aria-hidden
      >
        KK
      </span>
      {showName ? <span className="fw-semibold">{APP_NAME}</span> : null}
    </span>
  );
}
