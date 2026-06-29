import { Link } from "react-router-dom";
import { APP_NAME } from "../utils/constants.js";

const steps = [
  {
    title: "Pick your spot",
    body: "Choose restaurant, date, and time slot in a few taps.",
  },
  {
    title: "See live tables",
    body: "Availability updates from the server as tables fill up.",
  },
  {
    title: "Confirm instantly",
    body: "Secure your reservation and get back to your evening.",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero-section">
        <div className="container app-container">
          <div className="hero-content">
            <p className="text-warning small fw-bold mb-2">
              DISCOVER & BOOK
            </p>
            <h1 className="fw-bold mb-3 display-4">
              Find The Best Restaurants Near You
            </h1>
            <p className="lead mb-0">
              Premium reservations without the wait — real-time availability,
              clear confirmations, and a dashboard built for hosts and guests.
            </p>
            
            <div className="search-bar">
              <input type="text" placeholder="Restaurant or cuisine..."  />
              <input type="text" placeholder="Location..." />
              <Link to="/booking" className="btn btn-hero d-flex align-items-center justify-content-center">
                Search
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container app-container py-5">
        <div className="row row-cols-1 row-cols-md-3 g-4 text-center">
          {steps.map((step, i) => (
            <div className="col" key={step.title}>
              <div className="card glass-card border-0 shadow-sm rounded-4 h-100 p-4 p-md-4">
                <div className="text-success fw-bold display-6 lh-1 mb-3">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h2 className="h6 fw-semibold mb-2">{step.title}</h2>
                <p className="small text-muted mb-0">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
