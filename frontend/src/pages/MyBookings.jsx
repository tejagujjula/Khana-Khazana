import { Fragment, useEffect, useState } from "react";
import PageLayout from "../components/layout/PageLayout.jsx";
import SectionCard from "../components/layout/SectionCard.jsx";
import { getMyBookings, cancelBooking, createReview } from "../services/api.js";
import { getApiErrorMessage } from "../utils/apiError.js";
import { formatTimeSlotForDisplay } from "../utils/timeSlot.js";
import { useToast } from "../context/ToastContext.jsx";

export default function MyBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleSubmitReview = async (e, bookingId) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await createReview({
        bookingId,
        rating: Number(reviewData.rating),
        comment: reviewData.comment,
      });
      toast.success("Review submitted successfully.");
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, hasReviewed: true } : b))
      );
      setReviewingId(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    
    setCancellingId(id);
    try {
      await cancelBooking(id);
      toast.success("Booking cancelled successfully.");
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { 
          ...b, 
          status: "cancelled",
          refundStatus: b.paymentStatus === "paid" ? "processed" : b.refundStatus 
        } : b))
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    setError("");

    getMyBookings()
      .then((res) => {
        console.log(res.data);
        if (!ignore) {
          setBookings(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch((err) => {
        console.error(err);
        if (!ignore) {
          setBookings([]);
          const msg = getApiErrorMessage(err);
          setError(msg);
          toast.error(msg);
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <PageLayout title="My Bookings" subtitle="Your latest reservations.">
      <SectionCard
        title="My Bookings"
        subtitle="Restaurant, date, time, and booking status."
        bodyClassName="p-0"
      >
        {loading ? (
          <div className="d-flex align-items-center gap-3 py-5 justify-content-center">
            <div
              className="spinner-border text-success"
              role="status"
              aria-label="Loading"
            />
            <span className="text-muted">Loading bookings…</span>
          </div>
        ) : null}

        {!loading && error ? (
          <div className="p-3 p-md-4">
            <p className="text-danger mb-0">{error}</p>
          </div>
        ) : null}

        {!loading && !error && bookings.length === 0 ? (
          <div className="p-3 p-md-4">
            <p className="text-muted mb-0">No bookings yet</p>
          </div>
        ) : null}

        {!loading && !error && bookings.length > 0 ? (
          <div className="table-responsive rounded-4 border">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th scope="col" className="px-3 py-3">
                    Restaurant
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Date
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Time
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-end">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <Fragment key={b.id}>
                    <tr>
                      <td className="px-3 py-3">
                        <div className="fw-semibold">{b.restaurantName || "—"}</div>
                        {b.location ? (
                          <div className="small text-muted">{b.location}</div>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">
                        {b.date ? new Date(b.date).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-3 py-3">
                        <span className="d-block small text-muted">
                          {b.timeSlot || "—"}
                        </span>
                        {b.timeSlot ? (
                          <span className="small fw-medium">
                            {formatTimeSlotForDisplay(b.timeSlot)}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">
                        <div className="d-flex flex-column gap-2 align-items-start">
                          <span
                            className={`badge text-capitalize px-3 py-2 ${
                              b.status === "booked" ? "bg-success" : "bg-danger"
                            }`}
                          >
                            Status: {b.status || "—"}
                          </span>
                          <span
                            className={`badge text-capitalize px-3 py-2 ${
                              b.paymentStatus === "paid" ? "bg-success" : "bg-warning"
                            }`}
                            style={b.paymentStatus !== "paid" ? { color: "#000" } : {}}
                          >
                            Payment: {b.paymentStatus || "pending"}
                          </span>
                          {b.refundStatus === "processed" && (
                            <span className="badge bg-primary text-capitalize px-3 py-2">
                              Refund: Processed
                            </span>
                          )}
                          {b.paymentStatus === "paid" && b.refundStatus !== "processed" && (
                            <span className="small text-muted mt-1">
                              ₹100 reservation fee paid
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-end">
                        {b.status === "booked" && !b.hasReviewed && (
                          <button
                            className="btn btn-outline-success btn-sm me-2"
                            onClick={() => {
                              setReviewingId(b.id);
                              setReviewData({ rating: 5, comment: "" });
                            }}
                          >
                            Add Review
                          </button>
                        )}
                        {b.status === "booked" && (
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleCancel(b.id)}
                            disabled={cancellingId === b.id}
                          >
                            {cancellingId === b.id ? "Cancelling..." : "Cancel"}
                          </button>
                        )}
                      </td>
                    </tr>
                    {reviewingId === b.id && (
                      <tr>
                        <td colSpan="5" className="p-3 border-bottom-0" style={{ backgroundColor: "var(--bg-main)" }}>
                          <form onSubmit={(e) => handleSubmitReview(e, b.id)} style={{ maxWidth: "500px" }}>
                            <div className="mb-3">
                              <label className="form-label fw-semibold small">Rating</label>
                              <select 
                                className="form-select form-select-sm" 
                                value={reviewData.rating}
                                onChange={(e) => setReviewData({...reviewData, rating: e.target.value})}
                              >
                                <option value="5">5 - Excellent</option>
                                <option value="4">4 - Good</option>
                                <option value="3">3 - Average</option>
                                <option value="2">2 - Poor</option>
                                <option value="1">1 - Terrible</option>
                              </select>
                            </div>
                            <div className="mb-3">
                              <label className="form-label fw-semibold small">Comment (optional)</label>
                              <textarea 
                                className="form-control form-control-sm" 
                                rows="2"
                                maxLength="500"
                                value={reviewData.comment}
                                onChange={(e) => setReviewData({...reviewData, comment: e.target.value})}
                              />
                            </div>
                            <div className="d-flex gap-2">
                              <button type="submit" className="btn btn-success btn-sm" disabled={submittingReview}>
                                {submittingReview ? "Submitting..." : "Submit Review"}
                              </button>
                              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setReviewingId(null)}>
                                Close
                              </button>
                            </div>
                          </form>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </SectionCard>
    </PageLayout>
  );
}

