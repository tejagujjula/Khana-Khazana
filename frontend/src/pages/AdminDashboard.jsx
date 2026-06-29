import { useState, useEffect, useCallback } from "react";
import PageLayout from "../components/layout/PageLayout.jsx";
import SectionCard from "../components/layout/SectionCard.jsx";
import FormGroup from "../components/forms/FormGroup.jsx";
import {
  createRestaurant,
  getAdminStats,
  getAllBookings,
  listRestaurants,
} from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { getApiErrorMessage } from "../utils/apiError.js";
import { formatBookingDate } from "../utils/formatDate.js";
import { formatTimeSlotForDisplay } from "../utils/timeSlot.js";

function validateRestaurant(name, location, totalTables) {
  const errors = {};
  if (!name.trim()) errors.name = "Please enter the restaurant name.";
  if (!location.trim()) errors.location = "Please enter the location.";
  if (totalTables === "" || totalTables == null) {
    errors.totalTables = "Please enter total tables.";
  } else {
    const n = Number(totalTables);
    if (!Number.isInteger(n) || n < 1) {
      errors.totalTables = "Enter a whole number of at least 1.";
    }
  }
  return errors;
}

function guestLabel(booking) {
  const u = booking.userId;
  if (u && typeof u === "object") {
    return u.name || u.email || "—";
  }
  return "—";
}

function restaurantLabel(booking) {
  const r = booking.restaurantId;
  if (r && typeof r === "object") {
    return r.name || "—";
  }
  return "—";
}

export default function AdminDashboard() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [totalTables, setTotalTables] = useState("");
  const [image, setImage] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 5;
  const [filterDate, setFilterDate] = useState("");
  const [filterRestaurantId, setFilterRestaurantId] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError("");
    try {
      const params = {
        page,
        limit,
        ...(filterDate ? { date: filterDate } : null),
        ...(filterRestaurantId ? { restaurantId: filterRestaurantId } : null),
      };
      const data = await getAllBookings(params);
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      const nextTotalPages =
        typeof data.totalPages === "number" && data.totalPages >= 1
          ? data.totalPages
          : 1;
      setTotalPages(nextTotalPages);
      const nextPage = typeof data.page === "number" ? data.page : page;
      if (nextPage !== page) setPage(nextPage);
    } catch (err) {
      setBookings([]);
      const msg = getApiErrorMessage(err);
      setBookingsError(msg);
      toast.error(msg);
    } finally {
      setBookingsLoading(false);
    }
  }, [toast, page, filterDate, filterRestaurantId]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError("");
    try {
      const data = await getAdminStats();
      setStats(data && typeof data === "object" ? data : null);
    } catch (err) {
      setStats(null);
      setStatsError(getApiErrorMessage(err));
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadRestaurants = useCallback(async () => {
    setRestaurantsLoading(true);
    try {
      const data = await listRestaurants();
      setRestaurants(Array.isArray(data.restaurants) ? data.restaurants : []);
    } catch (_err) {
      setRestaurants([]);
    } finally {
      setRestaurantsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    loadStats();
    loadRestaurants();
  }, [loadBookings, loadStats, loadRestaurants]);

  async function handleCreateRestaurant(e) {
    e.preventDefault();
    setTouched({ name: true, location: true, totalTables: true });
    const next = validateRestaurant(name, location, totalTables);
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const data = await createRestaurant({
        name: name.trim(),
        location: location.trim(),
        totalTables: Number(totalTables),
        image: image.trim(),
      });
      const msg = data.message || "Restaurant created.";
      toast.success(msg);
      setName("");
      setLocation("");
      setTotalTables("");
      setImage("");
      setTouched({});
      await loadBookings();
    } catch (err) {
      const msg = getApiErrorMessage(err);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageLayout
      title="Admin dashboard"
      subtitle="Create venues and review reservations across the platform."
    >
      <div className="row g-3 mb-4">
        <div className="col-12">
          {statsError ? (
            <div className="alert alert-warning border-0 shadow-sm mb-0">
              {statsError}
            </div>
          ) : null}
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="text-muted small fw-semibold">Total Bookings</div>
                <span className="text-primary fw-bold">▦</span>
              </div>
              <div className="display-6 fw-bold mt-2">
                {statsLoading ? "…" : stats?.totalBookings ?? "—"}
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="text-muted small fw-semibold">Total Users</div>
                <span className="text-success fw-bold">👤</span>
              </div>
              <div className="display-6 fw-bold mt-2">
                {statsLoading ? "…" : stats?.totalUsers ?? "—"}
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="text-muted small fw-semibold">Total Restaurants</div>
                <span className="text-warning fw-bold">⌂</span>
              </div>
              <div className="display-6 fw-bold mt-2">
                {statsLoading ? "…" : stats?.totalRestaurants ?? "—"}
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card glass-card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="text-muted small fw-semibold">Top Slot</div>
                <span className="text-danger fw-bold">⏱</span>
              </div>
              <div className="fw-bold mt-2" style={{ fontSize: "1.15rem" }}>
                {statsLoading ? (
                  "…"
                ) : stats?.mostPopularTimeSlot ? (
                  <>
                    <span className="d-block small text-muted">
                      {stats.mostPopularTimeSlot}
                    </span>
                    <span className="d-block">
                      {formatTimeSlotForDisplay(stats.mostPopularTimeSlot)}
                    </span>
                  </>
                ) : (
                  "—"
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <SectionCard
            title="Create restaurant"
            subtitle="Add name, location, and table capacity."
          >
            <form onSubmit={handleCreateRestaurant} noValidate>
              <FormGroup
                id="admin-restaurant-name"
                label="Restaurant name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={touched.name ? errors.name : ""}
              />
              <FormGroup
                id="admin-restaurant-location"
                label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                error={touched.location ? errors.location : ""}
              />
              <FormGroup
                id="admin-restaurant-tables"
                label="Total tables"
                type="number"
                min={1}
                step={1}
                value={totalTables}
                onChange={(e) => setTotalTables(e.target.value)}
                error={touched.totalTables ? errors.totalTables : ""}
              />
              <FormGroup
                id="admin-restaurant-image"
                label="Image URL (optional)"
                type="text"
                placeholder="https://example.com/image.jpg"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-success btn-lg px-4 mt-2 shadow-sm d-inline-flex align-items-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden
                    />
                    Saving…
                  </>
                ) : (
                  "Create restaurant"
                )}
              </button>
            </form>
          </SectionCard>
        </div>
        <div className="col-12 col-xl-7">
          <SectionCard
            title="All bookings"
            subtitle="Latest reservations (admin access required)."
            bodyClassName="p-0"
          >
            <div className="p-3 p-md-4 border-bottom border-secondary border-opacity-25">
              <div className="row g-2 align-items-end mb-3">
                <div className="col-12 col-md-5">
                  <label htmlFor="admin-booking-filter-date" className="form-label small text-muted mb-1">
                    Date
                  </label>
                  <input
                    id="admin-booking-filter-date"
                    type="date"
                    className="form-control form-control-sm"
                    value={filterDate}
                    onChange={(e) => {
                      setPage(1);
                      setFilterDate(e.target.value);
                    }}
                  />
                </div>
                <div className="col-12 col-md-5">
                  <label
                    htmlFor="admin-booking-filter-restaurant"
                    className="form-label small text-muted mb-1"
                  >
                    Restaurant
                  </label>
                  <select
                    id="admin-booking-filter-restaurant"
                    className="form-select form-select-sm"
                    value={filterRestaurantId}
                    onChange={(e) => {
                      setPage(1);
                      setFilterRestaurantId(e.target.value);
                    }}
                    disabled={restaurantsLoading}
                  >
                    <option value="">All restaurants</option>
                    {restaurants.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-2 d-grid">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      setPage(1);
                      setFilterDate("");
                      setFilterRestaurantId("");
                    }}
                    disabled={!filterDate && !filterRestaurantId}
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
              <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
                  onClick={() => loadBookings()}
                  disabled={bookingsLoading}
                >
                  {bookingsLoading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden
                      />
                      Refreshing…
                    </>
                  ) : (
                    "Refresh list"
                  )}
                </button>
                <span className="small text-muted">
                  Page {page} of {totalPages}
                </span>
              </div>
            </div>
            <div className="p-3 p-md-4">
              {bookingsError ? (
                <div
                  className="alert alert-danger border-0 shadow-sm mb-0"
                  role="alert"
                >
                  {bookingsError}
                </div>
              ) : null}

              {bookingsLoading && !bookingsError ? (
                <div className="d-flex align-items-center gap-3 py-5 justify-content-center">
                  <div
                    className="spinner-border text-success"
                    role="status"
                    aria-label="Loading"
                  />
                  <span className="text-muted">Loading bookings…</span>
                </div>
              ) : null}

              {!bookingsLoading && !bookingsError && bookings.length === 0 ? (
                <p className="text-muted small mb-0 py-3 text-center">
                  No bookings yet
                </p>
              ) : null}

              {!bookingsLoading && bookings.length > 0 ? (
                <>
                  <div className="table-responsive rounded-3 border shadow-sm">
                    <table className="table table-striped table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th scope="col" className="px-3 py-3">
                            Date
                          </th>
                          <th scope="col" className="px-3 py-3">
                            Slot
                          </th>
                          <th scope="col" className="px-3 py-3">
                            Guests
                          </th>
                          <th scope="col" className="px-3 py-3">
                            Restaurant
                          </th>
                          <th scope="col" className="px-3 py-3">
                            Guest
                          </th>
                          <th scope="col" className="px-3 py-3">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b._id}>
                            <td className="px-3 py-3 small">
                              {formatBookingDate(b.date)}
                            </td>
                            <td className="px-3 py-3">
                              <span className="d-block small text-muted">
                                {b.timeSlot}
                              </span>
                              <span className="small fw-medium">
                                {formatTimeSlotForDisplay(b.timeSlot)}
                              </span>
                            </td>
                            <td className="px-3 py-3">{b.numberOfGuests}</td>
                            <td className="px-3 py-3 small">
                              {restaurantLabel(b)}
                            </td>
                            <td className="px-3 py-3 small">{guestLabel(b)}</td>
                            <td className="px-3 py-3">
                              <span className="badge bg-secondary text-capitalize px-3 py-2">
                                {b.status || "—"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <nav className="mt-3" aria-label="Bookings pagination">
                    <ul className="pagination pagination-sm justify-content-center mb-0">
                      <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page <= 1 || bookingsLoading}
                        >
                          Previous
                        </button>
                      </li>
                      <li className="page-item disabled">
                        <span className="page-link">
                          Page {page} of {totalPages}
                        </span>
                      </li>
                      <li
                        className={`page-item ${
                          page >= totalPages ? "disabled" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          onClick={() =>
                            setPage((p) => Math.min(totalPages, p + 1))
                          }
                          disabled={page >= totalPages || bookingsLoading}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                </>
              ) : null}
            </div>
          </SectionCard>
        </div>
      </div>
    </PageLayout>
  );
}
