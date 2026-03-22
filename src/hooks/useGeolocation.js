import { useState, useEffect } from 'react';

const FALLBACK_LAT = 28.6139;
const FALLBACK_LON = 77.2090;

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState('Fetching location...');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCityName = async (lat, lon) => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
        const data = await response.json();
        const city = data.address.city || data.address.town || data.address.village || data.address.state || 'Unknown Location';
        setLocationName(city);
      } catch (err) {
        setLocationName('Unknown Location');
      }
    };

    const handleSuccess = (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      setLocation({ latitude: lat, longitude: lon });
      fetchCityName(lat, lon);
      setIsLoading(false);
    };

    const handleError = (err) => {
      console.warn("Geolocation blocked or failed. Using fallback to Delhi.", err);
      setLocation({ latitude: FALLBACK_LAT, longitude: FALLBACK_LON });
      setLocationName('Delhi (Fallback)');
      setError(err);
      setIsLoading(false);
    };

    if (!navigator.geolocation) {
      handleError(new Error("Geolocation not supported"));
    } else {
      navigator.geolocation.getCurrentPosition(handleSuccess, handleError, { timeout: 10000 });
    }
  }, []);

  return { location, locationName, isLoading, error };
}
