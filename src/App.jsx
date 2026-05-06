import { useState, useRef } from 'react'
import './App.css'

const WMO = {
  0:  { emoji: '☀️',  label: 'Clear Sky' },
  1:  { emoji: '🌤️', label: 'Mainly Clear' },
  2:  { emoji: '⛅',  label: 'Partly Cloudy' },
  3:  { emoji: '☁️',  label: 'Overcast' },
  45: { emoji: '🌫️', label: 'Foggy' },
  48: { emoji: '🌫️', label: 'Icy Fog' },
  51: { emoji: '🌦️', label: 'Light Drizzle' },
  53: { emoji: '🌦️', label: 'Drizzle' },
  55: { emoji: '🌧️', label: 'Heavy Drizzle' },
  61: { emoji: '🌧️', label: 'Light Rain' },
  63: { emoji: '🌧️', label: 'Moderate Rain' },
  65: { emoji: '🌧️', label: 'Heavy Rain' },
  71: { emoji: '🌨️', label: 'Light Snow' },
  73: { emoji: '🌨️', label: 'Moderate Snow' },
  75: { emoji: '❄️',  label: 'Heavy Snow' },
  77: { emoji: '🌨️', label: 'Snow Grains' },
  80: { emoji: '🌦️', label: 'Light Showers' },
  81: { emoji: '🌧️', label: 'Rain Showers' },
  82: { emoji: '⛈️',  label: 'Violent Showers' },
  85: { emoji: '🌨️', label: 'Snow Showers' },
  86: { emoji: '❄️',  label: 'Heavy Snow Showers' },
  95: { emoji: '⛈️',  label: 'Thunderstorm' },
  96: { emoji: '⛈️',  label: 'Thunderstorm + Hail' },
  99: { emoji: '⛈️',  label: 'Thunderstorm + Heavy Hail' },
}

function getWeatherInfo(code) {
  return WMO[code] ?? { emoji: '🌡️', label: 'Unknown' }
}

export default function App() {
  const [zip, setZip] = useState('')
  const [weather, setWeather] = useState(null)
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const handleInput = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 5)
    setZip(val)
    if (error) setError('')
  }

  const fetchWeather = async () => {
    if (zip.length !== 5) {
      setError('Please enter a valid 5-digit ZIP code!')
      inputRef.current?.focus()
      return
    }

    setLoading(true)
    setError('')
    setWeather(null)
    setLocation(null)

    try {
      const geoRes = await fetch(`https://api.zippopotam.us/us/${zip}`)
      if (!geoRes.ok) throw new Error('zip_not_found')
      const geoData = await geoRes.json()

      const place = geoData.places[0]
      const lat = parseFloat(place.latitude)
      const lon = parseFloat(place.longitude)
      setLocation({
        city: place['place name'],
        state: place['state abbreviation'],
        zip,
      })

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,` +
        `precipitation,weather_code,wind_speed_10m` +
        `&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch`
      )
      if (!weatherRes.ok) throw new Error('weather_unavailable')
      const weatherData = await weatherRes.json()
      setWeather(weatherData.current)
    } catch (e) {
      if (e.message === 'zip_not_found') {
        setError(`ZIP code "${zip}" not found. Try another one!`)
      } else {
        setError('Something went wrong. Check your connection and try again!')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') fetchWeather()
  }

  const info = weather ? getWeatherInfo(weather.weather_code) : null

  return (
    <div className="app">
      <div className="blob blob1" />
      <div className="blob blob2" />
      <div className="blob blob3" />

      <div className="container">
        <header>
          <h1 className="logo">WeatherVibes</h1>
          <p className="tagline">What's the weather like rn? 👀</p>
        </header>

        <div className="search-box">
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Enter ZIP code..."
            value={zip}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            maxLength={5}
            className="zip-input"
            autoFocus
            aria-label="ZIP code"
          />
          <button
            onClick={fetchWeather}
            className="go-btn"
            disabled={loading}
            aria-label="Get weather"
          >
            {loading ? <span className="btn-spinner" /> : '🚀'}
          </button>
        </div>

        {error && <div className="error-msg">⚠️ {error}</div>}

        {loading && (
          <div className="loading">
            <div className="spinner" />
            <span>Checking the vibes...</span>
          </div>
        )}

        {weather && location && info && (
          <div className="weather-card">
            <div className="card-location">
              📍 {location.city}, {location.state}
              <span className="zip-badge">{location.zip}</span>
            </div>

            <div className="card-main">
              <div className="weather-emoji">{info.emoji}</div>
              <div className="temp-row">
                <span className="temp-num">{Math.round(weather.temperature_2m)}°</span>
                <span className="temp-unit">F</span>
              </div>
              <div className="weather-label">{info.label}</div>
            </div>

            <div className="stats-grid">
              <div className="stat">
                <div className="stat-icon">🌡️</div>
                <div className="stat-label">Feels Like</div>
                <div className="stat-value">{Math.round(weather.apparent_temperature)}°F</div>
              </div>
              <div className="stat">
                <div className="stat-icon">💧</div>
                <div className="stat-label">Humidity</div>
                <div className="stat-value">{weather.relative_humidity_2m}%</div>
              </div>
              <div className="stat">
                <div className="stat-icon">💨</div>
                <div className="stat-label">Wind</div>
                <div className="stat-value">{Math.round(weather.wind_speed_10m)} mph</div>
              </div>
              <div className="stat">
                <div className="stat-icon">🌧️</div>
                <div className="stat-label">Precip</div>
                <div className="stat-value">
                  {weather.precipitation > 0 ? `${weather.precipitation.toFixed(2)}"` : 'None'}
                </div>
              </div>
            </div>
          </div>
        )}

        <footer>Powered by Open-Meteo &amp; Zippopotam 🔥 No API key needed.</footer>
      </div>
    </div>
  )
}
