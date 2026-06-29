import { http } from "./http.js";

export function getHealth() {
  return http.get("/health").then((res) => res.data);
}

export function login(payload) {
  return http.post("/auth/login", payload).then((res) => res.data);
}

export function signup(payload) {
  return http.post("/auth/signup", payload).then((res) => res.data);
}

export function createBooking(payload) {
  return http.post("/bookings", payload).then((res) => res.data);
}

/**
 * GET /api/bookings/availability — requires auth; query: restaurantId, date, timeSlot.
 */
export function getBookingAvailability(params) {
  return http
    .get("/bookings/availability", { params })
    .then((res) => res.data);
}

/**
 * GET /api/bookings/suggestions — ranked slots; requires auth.
 * @returns {Promise<Array<{ timeSlot: string, availableTables: number }>>}
 */
export function getBookingSuggestions(params) {
  return http.get("/bookings/suggestions", { params }).then((res) => res.data);
}

/**
 * GET /api/bookings — admin only; optional query: restaurantId, date.
 */
export function getAllBookings(params) {
  return http.get("/bookings", { params }).then((res) => res.data);
}

export function createRestaurant(payload) {
  return http.post("/restaurants", payload).then((res) => res.data);
}

export function listRestaurants() {
  return http.get("/restaurants").then((res) => res.data);
}

export const getMyBookings = () => {
  return http.get("/bookings/my");
};

export function getAdminStats() {
  return http.get("/admin/stats").then((res) => res.data);
}

export function cancelBooking(id) {
  return http.patch(`/bookings/${id}/cancel`).then((res) => res.data);
}

export const createReview = (data) =>
  http.post("/reviews", data).then((res) => res.data);

export const getReviews = (restaurantId) =>
  http.get(`/reviews/${restaurantId}`).then((res) => res.data);
