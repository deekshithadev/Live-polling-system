import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

// Components
import LandingPage from './components/LandingPage';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';

const socket = io(process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000');

function App() {
  const [userType, setUserType] = useState(null); // 'teacher' or 'student'
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'teacher', 'student'

  const handleUserTypeSelect = (type) => {
    setUserType(type);
    setCurrentView(type);
  };

  const handleBackToLanding = () => {
    setUserType(null);
    setCurrentView('landing');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'teacher':
        return <TeacherDashboard socket={socket} onBack={handleBackToLanding} />;
      case 'student':
        return <StudentDashboard socket={socket} onBack={handleBackToLanding} />;
      default:
        return <LandingPage onUserTypeSelect={handleUserTypeSelect} />;
    }
  };

  return (
    <div className="App min-h-screen bg-gray-50">
      {renderCurrentView()}
    </div>
  );
}

export default App;
