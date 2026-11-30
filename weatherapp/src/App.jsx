import { useEffect, useState } from 'react'
import './App.css'

function getDescription(code) {
  if (code === 0) return 'Clear sky'
  if (code < 4) return 'Partly cloudy'
  if (code < 50) return 'Foggy'
  if (code < 70) return 'Rainy'
  if (code < 80) return 'Snowy'
  return 'Stormy'
}

function getIcon(code) {
  if (code === 0) return '☀️'
  if (code < 4) return '⛅'
  if (code < 50) return '🌫️'
  if (code < 70) return '🌧️'
  if (code < 80) return '❄️'
  return '⛈️'
}

async function findWeather(city) {
  const locationResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
  )
  const locationData = await locationResponse.json()

  if (!locationData.results) {
    throw new Error('City not found')
  }

  const place = locationData.results[0]
  const weatherResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`,
  )
  const weatherData = await weatherResponse.json()

  return {
    name: place.name,
    country: place.country,
    temperature: weatherData.current.temperature_2m,
    description: getDescription(weatherData.current.weather_code),
    icon: getIcon(weatherData.current.weather_code),
    humidity: weatherData.current.relative_humidity_2m,
    wind: weatherData.current.wind_speed_10m,
  }
}

function App() {
  const [city, setCity] = useState('London')
  const [weather, setWeather] = useState(null)
  const [message, setMessage] = useState('Loading weather...')

  async function showWeather(cityName) {
    setMessage('Loading weather...')
    try {
      const result = await findWeather(cityName)
      setWeather(result)
      setMessage('')
    } catch {
      setWeather(null)
      setMessage('Could not find that city. Please try again.')
    }
  }

  useEffect(() => {
    findWeather('London')
      .then((result) => {
        setWeather(result)
        setMessage('')
      })
      .catch(() => {
        setMessage('Could not load the weather.')
      })
  }, [])

  function handleSubmit(event) {
    event.preventDefault()
    if (city.trim()) showWeather(city)
  }

  return (
    <main className="app">
      <h1>Weather App</h1>
      <p className="subtitle">Search for a city</p>

      <form className="search-section" onSubmit={handleSubmit}>
        <input
          aria-label="City name"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter a city"
        />
        <button type="submit">Search</button>
      </form>

      {message && <p className="message">{message}</p>}

      {weather && (
        <section className="weather-card" aria-label="Current weather">
          <div className="location-row">
            <div>
              <h2>{weather.name}, {weather.country}</h2>
            </div>
            <span className="weather-icon">{weather.icon}</span>
          </div>
          <div className="main-weather">
            <p className="temperature">{Math.round(weather.temperature)}°</p>
            <div>
              <p className="description">{weather.description}</p>
            </div>
          </div>
          <div className="weather-details">
            <p><span>Humidity</span><strong>{weather.humidity}%</strong></p>
            <p><span>Wind</span><strong>{Math.round(weather.wind)} mph</strong></p>
            <p><span>Units</span><strong>Fahrenheit</strong></p>
          </div>
        </section>
      )}

      <footer>Data from <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></footer>
    </main>
  )
}

export default App