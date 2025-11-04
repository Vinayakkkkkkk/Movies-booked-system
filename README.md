# Movie Booking System - Backend

Backend API for movie booking system with seat locking and transactions.

## Setup
```bash
npm install
```

## Environment Variables

Create `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/movie-booking
```

## Run
```bash
# Development
npm run dev

# Production
npm start
```

## Seed Database

POST http://localhost:5000/api/seed

## API Endpoints

- GET /api/movies - Get all movies
- GET /api/movies/:id - Get single movie
- POST /api/bookings - Create booking
- GET /api/bookings?email=user@email.com - Get bookings
- PUT /api/bookings/:id/cancel - Cancel booking
- GET /api/seats/availability - Check seat availability