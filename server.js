const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Routes
const movieRoutes = require('./routes/movieRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const seatRoutes = require('./routes/seatRoutes');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/movies', movieRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/seats', seatRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Seed with sample data (old method)
app.post('/api/seed', async (req, res, next) => {
  try {
    const Movie = require('./models/Movie');
    const Booking = require('./models/Booking');
    const SeatLock = require('./models/SeatLock');

    await Movie.deleteMany({});
    await Booking.deleteMany({});
    await SeatLock.deleteMany({});

    const movies = [
      {
        title: "Inception",
        description: "A thief who steals corporate secrets through dream-sharing technology.",
        genre: "sci-fi",
        rating: 8.8,
        duration: 148,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Inception",
        showtimes: [
          { time: "10:00 AM", availableSeats: 64 },
          { time: "2:00 PM", availableSeats: 64 },
          { time: "6:00 PM", availableSeats: 64 },
          { time: "9:30 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2010-07-16")
      },
      {
        title: "The Dark Knight",
        description: "Batman faces the Joker in a battle for Gotham's soul.",
        genre: "action",
        rating: 9.0,
        duration: 152,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Dark+Knight",
        showtimes: [
          { time: "11:00 AM", availableSeats: 64 },
          { time: "3:00 PM", availableSeats: 64 },
          { time: "7:00 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2008-07-18")
      },
      {
        title: "Parasite",
        description: "A poor family schemes to become employed by a wealthy family.",
        genre: "thriller",
        rating: 8.5,
        duration: 132,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Parasite",
        showtimes: [
          { time: "12:00 PM", availableSeats: 64 },
          { time: "4:00 PM", availableSeats: 64 },
          { time: "8:00 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2019-05-30")
      },
      {
        title: "Interstellar",
        description: "A team of explorers travel through a wormhole in space.",
        genre: "sci-fi",
        rating: 8.6,
        duration: 169,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Interstellar",
        showtimes: [
          { time: "1:00 PM", availableSeats: 64 },
          { time: "5:00 PM", availableSeats: 64 },
          { time: "8:30 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2014-11-07")
      },
      {
        title: "Get Out",
        description: "A young African-American visits his white girlfriend's parents.",
        genre: "horror",
        rating: 7.7,
        duration: 104,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Get+Out",
        showtimes: [
          { time: "2:30 PM", availableSeats: 64 },
          { time: "6:30 PM", availableSeats: 64 },
          { time: "10:00 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2017-02-24")
      },
      {
        title: "The Shawshank Redemption",
        description: "Two imprisoned men bond over years, finding redemption.",
        genre: "drama",
        rating: 9.3,
        duration: 142,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Shawshank",
        showtimes: [
          { time: "10:30 AM", availableSeats: 64 },
          { time: "2:30 PM", availableSeats: 64 },
          { time: "6:30 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("1994-09-23")
      },
      {
        title: "Superbad",
        description: "Two co-dependent high school seniors try to score alcohol.",
        genre: "comedy",
        rating: 7.6,
        duration: 113,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Superbad",
        showtimes: [
          { time: "11:30 AM", availableSeats: 64 },
          { time: "3:30 PM", availableSeats: 64 },
          { time: "7:30 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2007-08-17")
      },
      {
        title: "Mad Max: Fury Road",
        description: "In a post-apocalyptic wasteland, a woman rebels.",
        genre: "action",
        rating: 8.1,
        duration: 120,
        poster: "https://placehold.co/300x450/1a1a1a/e50914?text=Mad+Max",
        showtimes: [
          { time: "11:00 AM", availableSeats: 64 },
          { time: "3:00 PM", availableSeats: 64 },
          { time: "7:00 PM", availableSeats: 64 }
        ],
        releaseDate: new Date("2015-05-15")
      }
    ];

    await Movie.insertMany(movies);

    res.json({
      success: true,
      message: 'Database seeded successfully',
      data: { moviesCreated: movies.length }
    });
  } catch (error) {
    next(error);
  }
});

// Seed with TMDB data - POST method
app.post('/api/seed-tmdb', async (req, res, next) => {
  try {
    const tmdbService = require('./utils/tmdbService');
    const Movie = require('./models/Movie');
    const Booking = require('./models/Booking');
    const SeatLock = require('./models/SeatLock');

    await Movie.deleteMany({});
    await Booking.deleteMany({});
    await SeatLock.deleteMany({});

    console.log('📡 Fetching movies from TMDB...');

    const tmdbData = await tmdbService.getNowPlayingMovies(1);
    
    const moviesToSave = tmdbData.results
      .slice(0, 12)
      .map(movie => tmdbService.convertToOurFormat(movie));

    const moviesWithDetails = await Promise.all(
      moviesToSave.map(async (movie) => {
        try {
          const details = await tmdbService.getMovieDetails(movie.tmdbId);
          movie.duration = details.runtime || 120;
          return movie;
        } catch (error) {
          console.error(`Error fetching details for ${movie.title}`);
          return movie;
        }
      })
    );

    await Movie.insertMany(moviesWithDetails);

    console.log('✅ TMDB movies imported successfully!');

    res.json({
      success: true,
      message: 'Database seeded with TMDB data successfully',
      data: { 
        moviesCreated: moviesWithDetails.length,
        movies: moviesWithDetails.map(m => ({ 
          title: m.title, 
          genre: m.genre, 
          rating: m.rating 
        }))
      }
    });

  } catch (error) {
    console.error('❌ TMDB Seed Error:', error.message);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Seed with TMDB data - GET method (for browser testing)
app.get('/api/seed-tmdb', async (req, res, next) => {
  try {
    const tmdbService = require('./utils/tmdbService');
    const Movie = require('./models/Movie');
    const Booking = require('./models/Booking');
    const SeatLock = require('./models/SeatLock');

    await Movie.deleteMany({});
    await Booking.deleteMany({});
    await SeatLock.deleteMany({});

    console.log('📡 Fetching movies from TMDB...');

    const tmdbData = await tmdbService.getNowPlayingMovies(1);
    
    const moviesToSave = tmdbData.results
      .slice(0, 12)
      .map(movie => tmdbService.convertToOurFormat(movie));

    const moviesWithDetails = await Promise.all(
      moviesToSave.map(async (movie) => {
        try {
          const details = await tmdbService.getMovieDetails(movie.tmdbId);
          movie.duration = details.runtime || 120;
          return movie;
        } catch (error) {
          console.error(`Error fetching details for ${movie.title}`);
          return movie;
        }
      })
    );

    await Movie.insertMany(moviesWithDetails);

    console.log('✅ TMDB movies imported successfully!');

    res.json({
      success: true,
      message: 'Database seeded with TMDB data successfully',
      data: { 
        moviesCreated: moviesWithDetails.length,
        movies: moviesWithDetails.map(m => ({ 
          title: m.title, 
          genre: m.genre, 
          rating: m.rating 
        }))
      }
    });

  } catch (error) {
    console.error('❌ TMDB Seed Error:', error.message);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Sync/Update movies from TMDB (without deleting existing bookings)
app.post('/api/sync-tmdb', async (req, res, next) => {
  try {
    const tmdbService = require('./utils/tmdbService');
    const Movie = require('./models/Movie');

    console.log('🔄 Syncing movies from TMDB...');

    const tmdbData = await tmdbService.getNowPlayingMovies(1);
    let addedCount = 0;
    let updatedCount = 0;

    for (const tmdbMovie of tmdbData.results.slice(0, 12)) {
      const movieData = tmdbService.convertToOurFormat(tmdbMovie);
      
      try {
        const details = await tmdbService.getMovieDetails(movieData.tmdbId);
        movieData.duration = details.runtime || 120;
      } catch (error) {
        console.error(`Error fetching details for ${movieData.title}`);
      }

      const existing = await Movie.findOne({ tmdbId: movieData.tmdbId });
      
      if (existing) {
        await Movie.findByIdAndUpdate(existing._id, movieData);
        updatedCount++;
      } else {
        await Movie.create(movieData);
        addedCount++;
      }
    }

    console.log('✅ TMDB sync completed!');

    res.json({
      success: true,
      message: 'TMDB sync completed',
      data: { 
        added: addedCount, 
        updated: updatedCount,
        total: addedCount + updatedCount
      }
    });

  } catch (error) {
    console.error('❌ TMDB Sync Error:', error.message);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Error handler (must be last)
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV}`);
});