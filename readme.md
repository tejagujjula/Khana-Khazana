# 🍽️ Khana Khazana – Smart Restaurant Reservation System

A full-stack **MERN Stack** web application developed as part of the **Software Engineering & Project Management (SEPM)** course. The system streamlines restaurant table reservations by providing secure booking, role-based access control, overbooking prevention, and reservation management through an intuitive user interface.

---

## 📌 Features

- 🔐 User Authentication using JWT
- 👥 Role-Based Access Control (User & Admin)
- 🍽️ Restaurant Browsing
- 📅 Date & Time Slot Based Reservation
- 🚫 Real-Time Overbooking Prevention
- 💳 Simulated Payment Gateway
- ❌ Booking Cancellation & Refund Management
- ⭐ Rating & Review System
- 📱 Responsive User Interface
- 📊 Admin Dashboard for Reservation Management

---

## 🛠️ Tech Stack

### Frontend
- React.js (Vite)
- Bootstrap
- HTML5
- CSS3
- JavaScript (ES6)

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)

### API Testing
- Thunder Client

### Version Control
- Git
- GitHub

---

## 🏗️ Software Engineering Concepts Applied

- Agile Software Development
- Sprint Planning
- Software Development Life Cycle (SDLC)
- Software Requirement Specification (SRS)
- Use Case Modeling
- Entity Relationship Design
- RESTful API Design
- Role-Based Access Control (RBAC)
- Database Schema Design
- Software Testing

---

## 🚀 System Workflow

1. User Registration & Login
2. Browse Restaurants
3. Select Date & Time Slot
4. Check Real-Time Availability
5. Complete Booking
6. Simulated Payment
7. Booking Confirmation
8. Cancellation & Refund (Optional)
9. Submit Rating & Review

---

## ✨ Key Highlights

- Prevents overbooking using database-level validation.
- Uses MongoDB constraints for reservation consistency.
- Implements secure JWT-based authentication.
- Modular REST API architecture.
- Responsive and user-friendly interface.
- Built following Agile development practices.

---

## 📂 Project Structure

```
Khana-Khazana/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   └── package.json
│
├── README.md
└── package.json
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/your-username/Khana-Khazana.git
```

### Navigate to Project

```bash
cd Khana-Khazana
```

### Install Backend Dependencies

```bash
cd server
npm install
```

### Install Frontend Dependencies

```bash
cd ../client
npm install
```

### Configure Environment Variables

Create a `.env` file inside the **server** directory.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### Run Backend

```bash
cd server
npm run dev
```

### Run Frontend

```bash
cd client
npm run dev
```

---

## 🔮 Future Enhancements

- Stripe/Razorpay Integration
- Email Confirmation
- SMS Notifications
- Cloud Image Storage
- Mobile Application
- AI-Based Table Recommendation

---

## 👨‍💻 Author

**Teja Reddy Gujjula**

- LinkedIn: https://www.linkedin.com/in/teja-reddy-g/
- GitHub: https://github.com/tejagujjula

---