import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout.jsx";
import SectionCard from "../components/layout/SectionCard.jsx";
import FormGroup from "../components/forms/FormGroup.jsx";
import {
  createBooking,
  getBookingAvailability,
  getBookingSuggestions,
  listRestaurants,
  getReviews,
} from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getApiErrorMessage } from "../utils/apiError.js";
import {
  buildTimeSlotFromTimeInputs,
  formatTimeSlotForDisplay,
  validateTimeRangeOrder,
} from "../utils/timeSlot.js";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
const TIME_HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

function composedTimeSlot(timeStart, timeEnd) {
  return buildTimeSlotFromTimeInputs(timeStart, timeEnd);
}

function validate(restaurantId, date, timeStart, timeEnd, numberOfGuests) {
  const errors = {};
  if (!restaurantId.trim()) {
    errors.restaurantId = "Please select a restaurant.";
  } else if (!OBJECT_ID_REGEX.test(restaurantId.trim())) {
    errors.restaurantId = "Restaurant ID must be a valid identifier.";
  }
  if (!date) {
    errors.date = "Please choose a date.";
  } else {
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      errors.date = "Cannot book for past dates.";
    }
  }
  if (!timeStart) {
    errors.timeStart = "Please choose a start time.";
  } else if (!TIME_HHMM.test(timeStart)) {
    errors.timeStart = "Use a valid 24-hour time (HH:mm).";
  } else if (date) {
    const selectedDate = new Date(date);
    const today = new Date();
    if (selectedDate.toDateString() === today.toDateString()) {
      const currentMinutes = today.getHours() * 60 + today.getMinutes();
      const parts = timeStart.split(":");
      const startMinutes = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      if (startMinutes < currentMinutes) {
        errors.timeStart = "Time must be in the future.";
      }
    }
  }
  const rangeCheck = validateTimeRangeOrder(timeStart, timeEnd);
  if (!rangeCheck.ok) {
    errors.timeEnd = rangeCheck.message;
  } else if (timeEnd && !TIME_HHMM.test(timeEnd)) {
    errors.timeEnd = "Use a valid 24-hour end time (HH:mm).";
  }
  if (numberOfGuests === "" || numberOfGuests == null) {
    errors.numberOfGuests = "Please enter the number of guests.";
  } else {
    const n = Number(numberOfGuests);
    if (!Number.isInteger(n) || n < 1) {
      errors.numberOfGuests = "Enter a whole number of at least 1 guest.";
    } else if (n > 20) {
      errors.numberOfGuests = "Maximum 20 guests allowed per booking.";
    }
  }
  return errors;
}

function canFetchAvailability(restaurantId, date, timeStart, timeEnd) {
  const slot = composedTimeSlot(timeStart, timeEnd);
  if (!OBJECT_ID_REGEX.test(restaurantId.trim()) || !date || !slot) {
    return false;
  }
  if (!TIME_HHMM.test(timeStart)) return false;
  if (timeEnd && !TIME_HHMM.test(timeEnd)) return false;
  const order = validateTimeRangeOrder(timeStart, timeEnd);
  return order.ok;
}

function canFetchSuggestions(restaurantId, date) {
  return OBJECT_ID_REGEX.test(String(restaurantId).trim()) && Boolean(date);
}

export default function Booking() {
  const { isAuthenticated: loggedIn } = useAuth();
  const toast = useToast();

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(false);
  const [restaurantsError, setRestaurantsError] = useState("");

  const [restaurantId, setRestaurantId] = useState("");
  const [date, setDate] = useState("");
  const [timeStart, setTimeStart] = useState("");
  const [timeEnd, setTimeEnd] = useState("");
  const [numberOfGuests, setNumberOfGuests] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  const [availability, setAvailability] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [availabilityRefresh, setAvailabilityRefresh] = useState(0);

  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState("");

  const [reviewsInfo, setReviewsInfo] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [allReviews, setAllReviews] = useState({});

  const tableHintShown = useRef(false);

  useEffect(() => {
    if (restaurantId && !tableHintShown.current) {
      toast.info("Each table seats 4 people. Larger groups will require multiple tables.");
      tableHintShown.current = true;
    }
  }, [restaurantId, toast]);

  useEffect(() => {
    let ignore = false;

    if (!loggedIn) return undefined;

    setRestaurantsLoading(true);
    setRestaurantsError("");

    listRestaurants()
      .then((data) => {
        if (ignore) return;
        setRestaurants(Array.isArray(data.restaurants) ? data.restaurants : []);
      })
      .catch((err) => {
        if (ignore) return;
        setRestaurants([]);
        setRestaurantsError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setRestaurantsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [loggedIn]);

  useEffect(() => {
    let ignore = false;
    if (restaurants.length === 0) return;

    restaurants.forEach((r) => {
      getReviews(r._id)
        .then((data) => {
          if (!ignore && data) {
            setAllReviews((prev) => ({
              ...prev,
              [r._id]: data,
            }));
          }
        })
        .catch(console.error);
    });

    return () => {
      ignore = true;
    };
  }, [restaurants]);

  const timeSlotForApi = useMemo(
    () => composedTimeSlot(timeStart, timeEnd),
    [timeStart, timeEnd]
  );

  // Clear previous slot selection when filters change.
  useEffect(() => {
    setTimeStart("");
    setTimeEnd("");
  }, [restaurantId, date]);

  const slotDisplay = useMemo(() => {
    if (!timeSlotForApi) return "";
    return formatTimeSlotForDisplay(timeSlotForApi);
  }, [timeSlotForApi]);

  useEffect(() => {
    let ignore = false;

    if (!loggedIn) {
      setAvailability(null);
      setAvailabilityError("");
      setAvailabilityLoading(false);
      return undefined;
    }

    if (!canFetchAvailability(restaurantId, date, timeStart, timeEnd)) {
      setAvailability(null);
      setAvailabilityError("");
      setAvailabilityLoading(false);
      return undefined;
    }

    setAvailabilityLoading(true);
    setAvailabilityError("");
    setAvailability(null);

    const params = {
      restaurantId: restaurantId.trim(),
      date: new Date(date).toISOString(),
      timeSlot: timeSlotForApi,
    };

    getBookingAvailability(params)
      .then((data) => {
        if (!ignore) {
          setAvailability(data);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setAvailability(null);
          setAvailabilityError(getApiErrorMessage(err));
        }
      })
      .finally(() => {
        if (!ignore) {
          setAvailabilityLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [restaurantId, date, timeStart, timeEnd, availabilityRefresh, loggedIn]);

  /* Suggestions: GET /api/bookings/suggestions — re-fetches after a successful
   * booking (availabilityRefresh) so counts stay in sync. See bookingRoutes.js
   * for API-level test steps (duplicates, capacity, live suggestions). */
  useEffect(() => {
    let ignore = false;

    if (!loggedIn || !canFetchSuggestions(restaurantId, date)) {
      setSuggestions([]);
      setSuggestionsError("");
      setSuggestionsLoading(false);
      return undefined;
    }

    setSuggestionsLoading(true);
    setSuggestionsError("");

    const params = {
      restaurantId: restaurantId.trim(),
      date: new Date(date).toISOString(),
    };

    getBookingSuggestions(params)
      .then((data) => {
        if (!ignore) {
          setSuggestions(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setSuggestions([]);
          setSuggestionsError(getApiErrorMessage(err));
        }
      })
      .finally(() => {
        if (!ignore) setSuggestionsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [restaurantId, date, availabilityRefresh, loggedIn]);

  useEffect(() => {
    let ignore = false;
    if (!restaurantId) {
      setReviewsInfo(null);
      return;
    }
    
    setReviewsLoading(true);
    getReviews(restaurantId)
      .then((data) => {
        if (!ignore) setReviewsInfo(data);
      })
      .catch((err) => {
        console.error("Failed to fetch reviews", err);
        if (!ignore) setReviewsInfo(null);
      })
      .finally(() => {
        if (!ignore) setReviewsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [restaurantId]);

  function applySuggestion(timeSlot) {
    setTimeStart(timeSlot);
    setTimeEnd("");
  }

  function runValidation() {
    const next = validate(
      restaurantId,
      date,
      timeStart,
      timeEnd,
      numberOfGuests
    );
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // HARD BLOCK VALIDATION
    if (!numberOfGuests || Number(numberOfGuests) < 1) {
      toast.error("Please enter valid number of guests");
      return;
    }

    if (Number(numberOfGuests) > 20) {
      toast.error("Maximum 20 guests allowed");
      return;
    }

    setTouched({
      restaurantId: true,
      date: true,
      timeStart: true,
      timeEnd: true,
      numberOfGuests: true,
    });
    if (!runValidation()) return;

    setPaymentProcessing(true);
    setLoading(true);

    try {
      // Simulate payment delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setPaymentProcessing(false);

      const data = await createBooking({
        restaurantId: restaurantId.trim(),
        date: new Date(date).toISOString(),
        timeSlot: timeSlotForApi,
        numberOfGuests: Number(numberOfGuests),
        paymentStatus: "paid",
      });
      
      toast.success("Payment successful & booking confirmed");
      setAvailabilityRefresh((n) => n + 1);
    } catch (err) {
      setPaymentProcessing(false);
      const msg = getApiErrorMessage(err);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }
  const showAvailabilityHint =
    loggedIn && !canFetchAvailability(restaurantId, date, timeStart, timeEnd);

  return (
    <>
      {paymentProcessing && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" 
          style={{ zIndex: 1050, backgroundColor: "rgba(0, 0, 0, 0.6)" }}
        >
          <div className="card p-5 rounded-4 shadow text-center" style={{ backgroundColor: "var(--bg-card)" }}>
            <div className="spinner-border text-success mb-3" style={{ width: "3rem", height: "3rem" }} role="status" />
            <h4 className="fw-bold mb-2">Processing payment...</h4>
            <p className="text-muted mb-0">Please do not refresh the page.</p>
          </div>
        </div>
      )}
      <PageLayout
        title="Reservations"
        subtitle="Times are stored in 24-hour format (HH:mm). The panel shows a friendly 12-hour label."
      >
      <div className="row g-4 align-items-start">
        <div className="col-lg-7">
          <SectionCard
            title="New booking"
            subtitle="Signed-in guests can submit a reservation for the selected slot."
          >
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-4">
                <label className="form-label fw-medium text-secondary mb-3">
                  Select a Restaurant
                </label>
                
                {restaurantsLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-success" role="status" />
                    <p className="text-muted mt-2">Loading restaurants...</p>
                  </div>
                ) : restaurantsError ? (
                  <div className="alert alert-danger">{restaurantsError}</div>
                ) : restaurants.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted mt-2">No restaurants available</p>
                  </div>
                ) : (
                  <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
                    {restaurants.map((r) => {
                      const isSelected = restaurantId === r._id;
                      const reviewData = allReviews[r._id];
                      
                      return (
                        <div className="col" key={r._id}>
                          <div 
                            className={`card h-100 restaurant-card-wrapper border ${isSelected ? 'restaurant-card-selected' : 'border-light-subtle'}`}
                            onClick={() => setRestaurantId(r._id)}
                          >
                            <img 
                              src={r.image || "https://via.placeholder.com/400x250?text=Restaurant"} 
                              className="card-img-top object-fit-cover" 
                              alt={r.name} 
                              style={{ height: "140px" }}
                            />
                            <div className="card-body p-3 d-flex flex-column">
                              <h6 className="card-title fw-bold mb-1 text-truncate">{r.name}</h6>
                              <p className="card-text small text-muted mb-2 text-truncate">
                                {r.location || "Location not provided"}
                              </p>
                              
                              {reviewData ? (
                                reviewData.totalReviews > 0 ? (
                                  <p className="card-text small mb-2 text-warning fw-semibold">
                                    ⭐ {reviewData.averageRating?.toFixed(1) || "N/A"} ({reviewData.totalReviews} {reviewData.totalReviews === 1 ? "review" : "reviews"})
                                  </p>
                                ) : (
                                  <p className="card-text small mb-2 text-muted fw-semibold">
                                    No ratings yet
                                  </p>
                                )
                              ) : (
                                <p className="card-text small mb-2 text-muted fw-semibold placeholder-glow">
                                  <span className="placeholder col-6"></span>
                                </p>
                              )}

                              <button 
                                type="button" 
                                className={`btn btn-sm w-100 mt-auto ${isSelected ? 'btn-success fw-semibold' : 'btn-outline-secondary'}`}
                              >
                                {isSelected ? "Selected" : "Select"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {touched.restaurantId && errors.restaurantId && (
                  <div className="text-danger small mt-2">{errors.restaurantId}</div>
                )}
                {!errors.restaurantId && !restaurantsError && !restaurantsLoading && (
                  <div className="form-text mt-2">
                    Pick a restaurant to see smart slot suggestions.
                  </div>
                )}
              </div>
              <FormGroup
                id="booking-date"
                label="Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                error={touched.date ? errors.date : ""}
                min={new Date().toISOString().split("T")[0]}
              />

              <FormGroup
                id="booking-timeStart"
                label="Start time (24-hour)"
                type="time"
                value={timeStart}
                onChange={(e) => setTimeStart(e.target.value)}
                error={touched.timeStart ? errors.timeStart : ""}
              />
              <FormGroup
                id="booking-timeEnd"
                label="End time (optional)"
                type="time"
                value={timeEnd}
                onChange={(e) => setTimeEnd(e.target.value)}
                error={touched.timeEnd ? errors.timeEnd : ""}
              />
              <div className="api-box mb-4 mt-2">
                <strong>API value sent:</strong>{" "}
                <code className="user-select-all bg-transparent text-primary fs-6">
                  {timeSlotForApi || "—"}
                </code>
              </div>
              <div className="mb-4">
                <FormGroup
                  id="booking-numberOfGuests"
                  label="Number of guests"
                  type="number"
                  min={1}
                  max={20}
                  step={1}
                  value={numberOfGuests}
                  onChange={(e) => setNumberOfGuests(e.target.value)}
                  error={touched.numberOfGuests ? errors.numberOfGuests : ""}
                />
                <small className="text-muted d-block mt-n2">Each table seats up to 4 guests.</small>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg px-4 shadow-sm rounded-pill d-inline-flex align-items-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden
                      />
                      Processing…
                    </>
                  ) : (
                    "Pay & Confirm Booking"
                  )}
                </button>
                <Link
                  className="btn btn-outline-secondary btn-lg px-4 rounded-pill"
                  to="/"
                >
                  Back home
                </Link>
              </div>
            </form>
          </SectionCard>
        </div>
        <div className="col-lg-5">
          <div className="d-grid gap-4">
            {restaurantId && (reviewsLoading || reviewsInfo) && (
              <SectionCard
                title="Customer Reviews"
                bodyClassName="p-4 text-center"
              >
                {reviewsLoading ? (
                  <div className="spinner-border text-warning" role="status" />
                ) : (
                  <>
                    <h2 className="display-4 fw-bold text-warning mb-1">
                      ⭐ {reviewsInfo.averageRating || "0.0"} / 5
                    </h2>
                    <p className="text-muted small mb-0">
                      Based on {reviewsInfo.totalReviews} {reviewsInfo.totalReviews === 1 ? "review" : "reviews"}
                    </p>
                  </>
                )}
              </SectionCard>
            )}

            <SectionCard
              title="Smart Suggestions"
              subtitle="Alternative times if your exact slot is busy."
              bodyClassName="p-4"
            >
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                <span className="small text-muted">
                  {restaurantId && date
                    ? "Based on live table capacity"
                    : "Choose restaurant + date to begin"}
                </span>
                {suggestionsLoading ? (
                  <span className="spinner-border spinner-border-sm text-primary" />
                ) : null}
              </div>

              {!canFetchSuggestions(restaurantId, date) ? (
                <div className="rounded-4 border border-secondary border-opacity-25 p-3 app-surface">
                  <p className="text-muted small mb-0">
                    Select a restaurant and date on the left to see suggestions.
                  </p>
                </div>
              ) : suggestionsError ? (
                <div className="rounded-4 border border-warning border-opacity-25 p-3 app-surface">
                  <p className="text-warning small mb-0">{suggestionsError}</p>
                </div>
              ) : suggestions.length > 0 ? (
                <div className="d-flex flex-wrap gap-2">
                  {suggestions.map((s, idx) => {
                    const isBest = idx === 0 && s.availableTables > 0;
                    const active =
                      !timeEnd && composedTimeSlot(timeStart, "") === s.timeSlot;
                    const baseClass = active
                      ? "btn-primary"
                      : isBest
                        ? "btn-success"
                        : "btn-outline-secondary";
                    return (
                      <button
                        key={s.timeSlot}
                        type="button"
                        className={`btn btn-sm app-slot-btn position-relative ${baseClass} ${isBest ? "app-slot-btn-best" : ""} px-3`}
                        onClick={() => applySuggestion(s.timeSlot)}
                      >
                        <span className="fw-semibold">
                          {formatTimeSlotForDisplay(s.timeSlot)}
                        </span>
                        <span className="ms-2 badge text-bg-light">
                          {s.availableTables} left
                        </span>
                        {isBest ? (
                          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success">
                            Best
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : !suggestionsLoading ? (
                <div className="rounded-4 border border-light border-opacity-10 p-3 app-surface">
                  <p className="text-muted small mb-0">No slots available</p>
                </div>
              ) : null}
            </SectionCard>

          <SectionCard
            title="Table availability"
            subtitle="Uses the same time slot string as the booking API."
            headerClassName="text-light border-bottom border-light border-opacity-10"
            bodyClassName="p-4"
          >
            {showAvailabilityHint ? (
              <p className="text-muted small mb-0">
                Choose restaurant + date and pick a time to see counts.
              </p>
            ) : null}

            {slotDisplay ? (
              <p className="small text-muted mb-3 border-bottom pb-3">
                Guest-friendly time:{" "}
                <span className="fw-semibold">{slotDisplay}</span>
              </p>
            ) : null}

            {loggedIn && availabilityLoading ? (
              <div className="d-flex align-items-center gap-3 py-4">
                <div
                  className="spinner-border text-success"
                  role="status"
                  aria-label="Loading"
                />
                <span className="text-muted">Loading availability…</span>
              </div>
            ) : null}

            {availabilityError ? (
              <p className="text-danger small mt-2 mb-0">{availabilityError}</p>
            ) : null}

            {availability && !availabilityLoading ? (
              <div className="mt-2">
                <div className="rounded-4 app-surface p-4 mb-3 text-center">
                  <p className="text-uppercase small text-muted mb-1">
                    Available tables
                  </p>
                  <p className="display-4 fw-bold text-success mb-0">
                    {availability.availableTables}
                  </p>
                </div>
                <ul className="list-group list-group-flush rounded-3 border">
                  <li className="list-group-item d-flex justify-content-between align-items-center py-3">
                    <span className="text-secondary">Total tables</span>
                    <span className="fw-semibold">{availability.totalTables}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between align-items-center py-3">
                    <span className="text-secondary">Booked</span>
                    <span className="fw-semibold">{availability.bookedTables}</span>
                  </li>
                </ul>
              </div>
            ) : null}
          </SectionCard>
          </div>
        </div>
      </div>
    </PageLayout>
    </>
  );
}
