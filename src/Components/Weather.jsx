import { useEffect, useState } from 'react';
import './Weather.css';
import searchIcon from '../assets/images/search.png';
import clearIcon from '../assets/images/clear.png';
import humidityIcon from '../assets/images/humidity.png';
import windIcon from '../assets/images/wind.png';
import cloudyIcon from '../assets/images/clouds.png';
import rainIcon from '../assets/images/rain.png';
import snowIcon from '../assets/images/snow.png';
import drizzleIcon from '../assets/images/drizzle.png';
import mistIcon from '../assets/images/mist.png';

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const allIcons = {
    '01d': clearIcon,
    '01n': clearIcon,
    '02d': cloudyIcon,
    '02n': cloudyIcon,
    '03d': cloudyIcon,
    '03n': cloudyIcon,
    '04d': drizzleIcon,
    '04n': drizzleIcon,
    '09d': rainIcon,
    '09n': rainIcon,
    '10d': rainIcon,
    '10n': rainIcon,
    '13d': snowIcon,
    '13n': snowIcon,
    '50d': mistIcon,
    '50n': mistIcon,
  };

  const fetchWeatherData = async (searchCity, signal) => {
    const trimmedCity = searchCity.trim();
    if (!trimmedCity) return null;

    try {
      setError('');
      const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        trimmedCity
      )}&units=metric&appid=${import.meta.env.VITE_WEATHER_APP}`;

      const response = await fetch(apiUrl, { signal });
      const data = await response.json();

      if (Number(data.cod) !== 200) {
        setError(data.message || 'City not found');
        return null;
      }

      const weatherIcon = allIcons[data.weather[0].icon] || clearIcon;

      return {
        temperature: Math.round(data.main.temp),
        location: data.name,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // m/s → km/h
        icon: weatherIcon,
      };
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Something went wrong. Please try again.');
      }
      return null;
    }
  };

  // Fetch default weather on component mount
  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      setLoading(true);
      const data = await fetchWeatherData('Manapparai', controller.signal);
      if (data) {
        setWeatherData(data);
      }
      setLoading(false);
    })();

    return () => controller.abort();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    const controller = new AbortController();
    const data = await fetchWeatherData(city, controller.signal);

    if (data) {
      setWeatherData(data);
      setCity('');
    }
    setLoading(false);
  };

  return (
    <main className="weather-app-root">
      <section className="weather-card">
        <form className="search" onSubmit={handleSubmit}>
          <input
            type="search"
            className="search-input"
            placeholder="Search city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Search for a city"
          />
          <button
            className="search-btn"
            type="submit"
            disabled={loading}
            aria-label="Search"
          >
            <img src={searchIcon} alt="" />
          </button>
        </form>

        {loading && !weatherData && (
          <div className="loading">Loading weather...</div>
        )}

        {error && <div className="error">{error}</div>}

        {weatherData && !loading && (
          <>
            <div className="current">
              <div className="current-icon">
                <img src={weatherData.icon} alt="weather" />
              </div>
              <div className="current-main">
                <div className="temp">
                  {weatherData.temperature}
                  <span className="deg">°C</span>
                </div>
                <div className="location">{weatherData.location}</div>
              </div>
            </div>

            <div className="details">
              <div className="detail">
                <img src={humidityIcon} alt="Humidity" />
                <div className="meta">
                  <div className="label">Humidity</div>
                  <div className="value">{weatherData.humidity}%</div>
                </div>
              </div>

              <div className="detail">
                <img src={windIcon} alt="Wind" />
                <div className="meta">
                  <div className="label">Wind</div>
                  <div className="value">
                    {weatherData.windSpeed} km/h
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      <div className="attribution">Developed By : Lakshman</div>
    </main>
  );
};

export default Weather;
