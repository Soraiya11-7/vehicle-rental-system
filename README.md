# Vehicle Rental System — Backend API


## 📊 Project Overview

A modular **Node.js + TypeScript** backend for managing vehicles, users, authentication, and bookings, built with **PostgreSQL** as the relational database for data persistence and integrity.


🚀 **Live URL:** : [Vehicle Rental System](https://vehicle-rental-system-black.vercel.app/)

---
## 📖 Table of Contents
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [Live Demo](#live-demo)

---
## ✨ Features

### 🚗 Vehicle Management
- Add, update, delete vehicles

- Track availability status (available / booked)

- View all or single vehicle details

### 👤 Customer Management
- Create and manage customer profiles

- Admin can manage all users

### 📝 Booking System
- Create new bookings with date validation

- Auto price calculation (daily_rate × days)

- Cancel bookings (customer)

- Mark as returned (admin)

### 🔐 Authentication & Authorization
- Secure JWT-based login

- Password hashing via bcrypt

- Role-based access: Admin & Customer

- Middleware-protected routes

### 🗄️ Database (PostgreSQL)
- Users, Vehicles, Bookings tables

- Foreign key relationships

- Data validation and constraints

### 🧩 Modular Architecture
- Feature-based folder structure (auth, users, vehicles, bookings)

- Clean separation of routes, controllers, services

- Scalable and maintainable codebase


---

## 🛠 Technology Stack

- Node.js + TypeScript  
- Express.js  
- PostgreSQL  
- bcryptjs  
- JSON Web Tokens (JWT)  
- dotenv  
- tsx  

---

## 🛠 Installation

### Prerequisites
Before installing and running the project, ensure you have the following installed:
- **Node.js** 
- **NPM** or **Yarn** – Comes with Node.js installation
- **PostgreSQL Database** 
### Steps
1. **Clone the repository**

```sh
# Clone the repository
git clone https://github.com/Soraiya11-7/vehicle-rental-system

# Navigate to the project directory
cd vehicle-rental-system
```
2. **Install dependencies**

```sh
npm install
```
3. **Set up environment variables** (see `.env.example` below)

4. **Run the development server**

```sh
npm run dev
```


---

## ⚙️ Configuration (.env)

📌 **Create a `.env` file** in the root of the project and add the following:

```env
PORT=5000_like_this
CONNECTION_STR=your_postgresql_connection_str
JWT_SECRET=your_secret_key
```
🔹 Replace `your_value_here` with your actual credentials.

🚨 Important: Never expose your .env file in public repositories. Use .gitignore to keep it secure.

---

## 📦 Project Structure
```
📦 vehicle-rental-system
├── 📁 src
│   ├── 📁 config
│   │   └── index.ts
│   │
│   ├── 📁 middleware
│   │   └── auth.ts
│   │
│   ├── 📁 database
│   │   └── db.ts
│   │
│   ├── 📁 types
│   │   └── index.d.ts
│   │
│   ├── 📁 modules
│   │   ├── 📁 auth
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.routes.ts
│   │   │
│   │   ├── 📁 users
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   └── users.routes.ts
│   │   │
│   │   ├── 📁 Vehicles
│   │   │   ├── vehicle.controller.ts
│   │   │   ├── vehicle.service.ts
│   │   │   └── vehicle.routes.ts
│   │   │
│   │   └── 📁 Bookings
│   │       ├── booking.controller.ts
│   │       ├── booking.service.ts
│   │       └── booking.routes.ts
│   │
│   └── server.ts
│
├── package.json
├── tsconfig.json
├── .env
└── README.md
```


## 🎯 Usage

- ### Start server in development mode
```
npm run dev
```

- ### API Base URL
```
http://localhost:5000
```
- ### Production Base URL
```
https://vehicle-rental-system.onrender.com
```
### Testing the API
You can test endpoints using:

- Postman  
- Thunder Client (VS Code Extension)

To authenticate:

1. Register a user via `api/v1/auth/signup`  
2. Login via `api/v1/auth/signin`  

---

## API Endpoints

### 🔐 Authentication

| Method | Endpoint                | Access | Description                       |
|--------|-------------------------|--------|-----------------------------------|
| POST   | `/api/v1/auth/signup`   | Public | Register new user account        |
| POST   | `/api/v1/auth/signin`   | Public | Login and receive JWT token      |

### 🚗 Vehicles

| Method | Endpoint                      | Access     | Description                                                              |
|--------|-------------------------------|------------|--------------------------------------------------------------------------|
| POST   | `/api/v1/vehicles`            | Admin only | Add new vehicle with details                                            |
| GET    | `/api/v1/vehicles`            | Public     | View all vehicles in the system                                         |
| GET    | `/api/v1/vehicles/:vehicleId` | Public     | View specific vehicle details                                           |
| PUT    | `/api/v1/vehicles/:vehicleId` | Admin only | Update vehicle details, price or status                                 |
| DELETE | `/api/v1/vehicles/:vehicleId` | Admin only | Delete vehicle (only if no active bookings)                             |

### 👥 Users

| Method | Endpoint                | Access            | Description                                                              |
|--------|-------------------------|-------------------|--------------------------------------------------------------------------|
| GET    | `/api/v1/users`         | Admin only        | View all users in the system                                            |
| PUT    | `/api/v1/users/:userId` | Admin or Own      | Admin: Update any user<br>Customer: Update own profile only             |
| DELETE | `/api/v1/users/:userId` | Admin only        | Delete user (only if no active bookings)                                |

### 📅 Bookings

| Method | Endpoint                      | Access           | Description                                                              |
|--------|-------------------------------|------------------|--------------------------------------------------------------------------|
| POST   | `/api/v1/bookings`            | Customer or Admin| Create booking with dates<br>• Validates vehicle availability<br>• Calculates total price<br>• Updates vehicle status to "booked" |
| GET    | `/api/v1/bookings`            | Role-based       | Admin: View all bookings<br>Customer: View own bookings only            |
| PUT    | `/api/v1/bookings/:bookingId` | Role-based       | Customer: Cancel booking (before start date)<br>Admin: Mark as "returned"<br>System: Auto-mark as "returned" when period ends |

---

### 🔑 Access Levels
- **Public**: No authentication required
- **Customer**: Requires valid JWT token (customer role)
- **Admin**: Requires valid JWT token (admin role)
- **Role-based**: Access varies by user role
- **Admin or Own**: Admin can access all, customers can only access their own data

---
## 🌍 Live Demo & Repository

### 🚀 Live URL
   - Vercel: [Vehicle Rental System](https://vehicle-rental-system-black.vercel.app/)

🔗 GitHub Repository: [GitHub Link](https://github.com/Soraiya11-7/vehicle-rental-system)

---
