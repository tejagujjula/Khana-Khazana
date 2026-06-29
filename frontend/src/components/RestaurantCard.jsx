export default function RestaurantCard({
  name = "Restaurant Name",
  location = "Location",
  rating = "4.5",
  imageUrl = "https://via.placeholder.com/300x200",
  onBookNow,
}) {
  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <div className="card h-100 overflow-hidden">
        <img
          src={imageUrl}
          alt={name}
          className="card-img-top"
          style={{ height: "200px", objectFit: "cover" }}
        />
        <div className="card-body d-flex flex-column gap-2">
          <h3 className="h5 mb-0">{name}</h3>
          <p className="mb-0">{location}</p>
          <p className="mb-2">Rating: {rating}</p>
          <button
            type="button"
            className="btn btn-primary mt-auto"
            onClick={onBookNow}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
