import React, { useState } from 'react';
import { useGeolocation } from './hooks/useGeolocation';
import Navbar from './components/Navbar';
import LoadingSplash from './components/LoadingSplash';
import CurrentWeather from './pages/CurrentWeather';
import HistoricalAnalysis from './pages/HistoricalAnalysis';

function App() {
  const { location, locationName, isLoading, error } = useGeolocation();
  const [activeTab, setActiveTab] = useState('CURRENT');

  if (isLoading) {
    return <LoadingSplash message="ACQUIRING SIGNAL..." />;
  }

  return (
    <div className="app-container">
      <Navbar 
        locationName={locationName} 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />
      
      <main className="main-content">
        {activeTab === 'CURRENT' && (
          <CurrentWeather location={location} />
        )}
        {activeTab === 'HISTORICAL' && (
          <HistoricalAnalysis location={location} />
        )}
      </main>
    </div>
  );
}

export default App;
