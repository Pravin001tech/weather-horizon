import React, { useState, useEffect, useRef } from 'react';
import {
  Sun, Cloud, CloudRain, CloudLightning, Wind,
  Droplets, RefreshCw, Search, MapPin, X, ArrowRight
} from 'lucide-react';

const App = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationLabel, setLocationLabel] = useState('Current Location');
  const inputRef = useRef(null);

  // Focus input when search opens
  useEffect(() => {
    if (isSearching && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearching]);

  const fetchWeather = async (lat, lon) => {
    try {
      setLoading(true);
      setError(null);
      // Added sleep for smoother UI transition feel
      await new Promise(r => setTimeout(r, 600));

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );

      if (!response.ok) throw new Error("Unable to connect to weather satellites.");

      const data = await response.json();
      setWeather(data);
      setLoading(false);
      setIsSearching(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleManualSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      // Free Geocoding API (Open-Meteo)
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${searchQuery}&count=1&language=en&format=json`
      );
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`Could not find "${searchQuery}"`);
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      setLocationLabel(`${name}, ${country}`);
      fetchWeather(latitude, longitude);

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const getLocation = () => {
    setLoading(true);
    setError(null);
    setLocationLabel('Current Location');

    if (!navigator.geolocation) {
      // If no geo support, straight to search mode
      setLoading(false);
      setIsSearching(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(position.coords.latitude, position.coords.longitude);
      },
      () => {
        // If denied/error, stop loading and show search UI
        setLoading(false);
        setIsSearching(true);
      }
    );
  };

  useEffect(() => {
    getLocation();
  }, []);

  const getWeatherIcon = (code, isDay = 1) => {
    if (code === 0) return <Sun className={isDay ? "text-yellow-400" : "text-blue-200"} />;
    if (code >= 1 && code <= 3) return <Cloud className="text-gray-400" />;
    if (code >= 51 && code <= 67) return <CloudRain className="text-blue-400" />;
    if (code >= 71 && code <= 77) return <Droplets className="text-white" />;
    if (code >= 80 && code <= 99) return <CloudLightning className="text-indigo-500" />;
    return <Cloud className="text-gray-400" />;
  };

  const getWeatherDescription = (code) => {
    const codes = {
      0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
      45: "Fog", 48: "Rime Fog", 51: "Drizzle", 53: "Mod. Drizzle", 55: "Dense Drizzle",
      61: "Slight Rain", 63: "Rain", 65: "Heavy Rain", 71: "Snow", 73: "Mod. Snow",
      75: "Heavy Snow", 95: "Thunderstorm",
    };
    return codes[code] || "Unknown";
  };

  // --- Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white font-sans p-6">
        <div className="relative">
          <div className="w-12 h-12 border-t-2 border-white rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
        </div>
        <p className="mt-8 text-xs font-medium tracking-[0.3em] uppercase opacity-50 animate-pulse">
          Syncing with Atmosphere
        </p>
      </div>
    );
  }

  // --- Search/Error State ---
  // We combine error and search into one "Manual Entry" view for better UX
  if (isSearching || error || !weather) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white font-sans p-6 relative overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute top-[-20%] right-[-20%] w-[800px] h-[800px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] left-[-20%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="w-full max-w-md z-10 animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-8 text-center">
            <Search className="w-12 h-12 mx-auto mb-6 text-zinc-600" strokeWidth={1} />
            <h2 className="text-2xl font-light mb-2">Find your horizon</h2>
            <p className="text-zinc-500 text-sm">Enter a city to view the forecast.</p>
          </div>

          <form onSubmit={handleManualSearch} className="relative group">
            <input
              ref={inputRef}
              type="text"
              placeholder="e.g. San Francisco"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-zinc-600 text-white text-xl font-light py-6 px-8 rounded-3xl outline-none transition-all placeholder:text-zinc-700"
            />
            <button
              type="submit"
              disabled={!searchQuery}
              className="absolute right-3 top-3 bottom-3 aspect-square bg-white text-black rounded-2xl flex items-center justify-center hover:scale-95 active:scale-90 transition-all disabled:opacity-0 disabled:scale-50"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          {error && (
            <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-center">
              <p className="text-red-400 text-sm">{error}</p>
              <button onClick={() => setError(null)} className="mt-2 text-xs text-red-400/60 hover:text-red-400 underline">Try again</button>
            </div>
          )}

          <div className="mt-12 text-center">
            <button
              onClick={() => { setIsSearching(false); getLocation(); }}
              className="text-xs font-medium tracking-widest uppercase text-zinc-600 hover:text-white transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <MapPin className="w-3 h-3" /> Use Current Location
            </button>
          </div>
        </div>
      </div>
    );
  }

  const current = weather.current;
  const daily = weather.daily;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-indigo-500/30">

      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 right-0 w-full h-full transition-colors duration-[2000ms] ${current.is_day ? 'bg-gradient-to-br from-blue-900/20 via-black to-black' : 'bg-black'}`}></div>
        <div className={`absolute -top-1/4 -right-1/4 w-[60vw] h-[60vw] rounded-full blur-[150px] opacity-20 transition-all duration-[2000ms] ${current.is_day ? 'bg-sky-500' : 'bg-indigo-900'}`}></div>
        <div className={`absolute bottom-0 left-0 w-[50vw] h-[50vw] rounded-full blur-[150px] opacity-10 transition-all duration-[2000ms] ${current.is_day ? 'bg-orange-300' : 'bg-slate-800'}`}></div>
      </div>

      <main className="relative z-10 max-w-lg mx-auto px-6 py-8 md:py-16 flex flex-col min-h-screen">

        {/* Navigation / Header */}
        <header className="flex justify-between items-center mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <button
            onClick={() => setIsSearching(true)}
            className="group flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full backdrop-blur-md transition-all border border-white/5 hover:border-white/10"
          >
            <MapPin className="w-3 h-3 text-zinc-400 group-hover:text-white transition-colors" />
            <span className="text-sm font-medium tracking-tight text-zinc-200">{locationLabel}</span>
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => setIsSearching(true)}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors backdrop-blur-md border border-white/5"
            >
              <Search className="w-4 h-4 text-zinc-400" />
            </button>
            <button
              onClick={() => fetchWeather(weather.latitude, weather.longitude)}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors backdrop-blur-md border border-white/5"
            >
              <RefreshCw className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
        </header>

        {/* Hero Weather Section */}
        <section className="text-center mb-16 flex-grow flex flex-col justify-center animate-in fade-in duration-1000">
          <div className="flex justify-center mb-8 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
             {React.cloneElement(getWeatherIcon(current.weather_code, current.is_day), {
               className: "w-32 h-32 md:w-40 md:h-40",
               strokeWidth: 1
             })}
          </div>

          <div className="relative inline-block">
            <h1 className="text-[8rem] leading-[0.9] font-thin tracking-tighter bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent select-none">
              {Math.round(current.temperature_2m)}°
            </h1>
          </div>

          <p className="text-2xl font-light text-zinc-400 mt-4 tracking-wide">
            {getWeatherDescription(current.weather_code)}
          </p>
        </section>

        {/* Details Grid */}
        <section className="grid grid-cols-3 gap-4 mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
           {/* Wind */}
           <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.05] p-4 rounded-3xl flex flex-col items-center justify-center aspect-square">
             <Wind className="w-5 h-5 text-zinc-500 mb-2" />
             <span className="text-lg font-medium">{current.wind_speed_10m}</span>
             <span className="text-[10px] uppercase tracking-widest text-zinc-600">km/h</span>
           </div>

           {/* Humidity */}
           <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.05] p-4 rounded-3xl flex flex-col items-center justify-center aspect-square">
             <Droplets className="w-5 h-5 text-zinc-500 mb-2" />
             <span className="text-lg font-medium">{current.relative_humidity_2m}</span>
             <span className="text-[10px] uppercase tracking-widest text-zinc-600">%</span>
           </div>

           {/* Feels Like */}
           <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.05] p-4 rounded-3xl flex flex-col items-center justify-center aspect-square">
             <Sun className="w-5 h-5 text-zinc-500 mb-2" />
             <span className="text-lg font-medium">{Math.round(current.apparent_temperature)}°</span>
             <span className="text-[10px] uppercase tracking-widest text-zinc-600">Feels</span>
           </div>
        </section>

        {/* 5-Day Forecast */}
        <section className="bg-white/[0.02] backdrop-blur-md border border-white/[0.05] rounded-[2.5rem] p-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
          <div className="space-y-6">
            {daily.time.slice(0, 5).map((date, index) => (
              <div key={date} className="flex items-center justify-between group">
                <span className="w-16 text-sm font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors">
                  {index === 0 ? 'Today' : new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                </span>

                <div className="flex-1 flex justify-center opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all">
                  {React.cloneElement(getWeatherIcon(daily.weather_code[index], 1), { className: "w-5 h-5" })}
                </div>

                <div className="w-20 flex justify-end gap-3 text-sm">
                  <span className="font-semibold">{Math.round(daily.temperature_2m_max[index])}°</span>
                  <span className="text-zinc-600">{Math.round(daily.temperature_2m_min[index])}°</span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
};

export default App;
