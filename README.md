# Live Polling System

A full-stack real-time polling application built with React frontend and Express.js backend using Socket.io for live communication. This system allows teachers to create polls and students to participate in real-time with live results.

## Features

### Teacher Features
- Create polls with multiple-choice questions
- Start and manage poll questions with 60-second timer
- View live results in real-time as students submit answers
- Real-time updates of student responses
- Clean, intuitive dashboard interface

### Student Features
- Join polls by entering a unique name
- Answer questions within the time limit
- View live results after submitting answers
- Real-time updates of poll results
- Session persistence (name saved in localStorage)

### Technical Features
- Real-time communication using Socket.io
- Responsive design with Tailwind CSS
- In-memory storage for MVP (no database required)
- Live timer with automatic question ending
- Real-time result visualization with progress bars

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time communication
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **Socket.io-client** - Real-time communication
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client

## Project Structure

```
polling-system/
├── backend/                 # Express.js server
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── .env               # Environment variables
├── frontend/               # React application
│   ├── public/
│   │   └── index.html     # HTML template
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── LandingPage.js
│   │   │   ├── TeacherDashboard.js
│   │   │   └── StudentDashboard.js
│   │   ├── App.js         # Main app component
│   │   ├── index.js       # React entry point
│   │   ├── App.css        # App-specific styles
│   │   └── index.css      # Global styles with Tailwind
│   ├── package.json       # Frontend dependencies
│   ├── tailwind.config.js # Tailwind configuration
│   └── postcss.config.js  # PostCSS configuration
└── README.md              # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   npm start
   ```
   or for development with auto-restart:
   ```bash
   npm run dev
   ```

   The backend will start on `http://localhost:5000`

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000`

## Usage

### For Teachers

1. Open your browser and go to `http://localhost:3000`
2. Click on "Teacher" to access the teacher dashboard
3. Click "Create New Poll" to create a poll
4. Fill in the poll title and add questions with multiple choice options
5. Click "Create Poll" to save the poll
6. Click "Start Question" to begin the first question
7. Watch live results as students submit their answers
8. Use "End Question" to stop the current question
9. Start the next question or create a new poll

### For Students

1. Open your browser and go to `http://localhost:3000`
2. Click on "Student" to access the student interface
3. Enter your name and click "Join Poll"
4. Wait for the teacher to start a question
5. Select your answer from the multiple choices
6. Click "Submit Answer" to submit your response
7. View live results after submitting
8. Wait for the next question

## API Endpoints

### Backend API

- `GET /api/health` - Health check endpoint
- `GET /api/polls` - Get all polls
- `GET /api/current-poll` - Get current active poll
- `POST /api/polls` - Create a new poll

### Socket.io Events

#### Teacher Events
- `teacher-join` - Teacher joins the session
- `create-poll` - Create a new poll
- `start-question` - Start a specific question
- `end-question` - End the current question
- `get-current-poll` - Request current poll data

#### Student Events
- `student-join` - Student joins the session
- `submit-answer` - Submit an answer to a question
- `get-current-poll` - Request current poll data

#### Broadcast Events
- `poll-created` - New poll created
- `question-started` - Question has started
- `results-updated` - Results have been updated
- `question-ended` - Question has ended

## Environment Variables

### Backend (.env)
```env
PORT=5000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

## Development

### Running in Development Mode

1. Start the backend in development mode:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend in development mode:
   ```bash
   cd frontend
   npm start
   ```

### Building for Production

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. The production build will be in the `build` folder

## Features in Detail

### Real-time Updates
- Live results update as students submit answers
- Real-time timer countdown
- Instant feedback for all participants

### Timer System
- 60-second default time limit per question
- Automatic question ending when time expires
- Visual countdown timer for both teachers and students

### Result Visualization
- Live progress bars showing answer distribution
- Percentage calculations for each option
- Total response count display

### Session Management
- Student names are stored in localStorage
- Automatic reconnection for students
- Session persistence across browser refreshes

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support or questions, please create an issue in the repository.

---

**Note**: This is an MVP version with in-memory storage. For production use, consider adding a database for persistent storage and user authentication.
