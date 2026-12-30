import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Cloud, Sun, CloudRain, Wind, Droplets, MapPin, Sparkles, RefreshCw } from 'lucide-react';

interface WeatherData {
  location: string;
  temperature_c: number;
  apparent_temperature_c: number;
  humidity_percent: number;
  wind_speed_kmh: number;
  precipitation_mm: number;
  condition: string;
  agricultural_advisory: string;
}

export const WeatherWidget: React.FC<{ initialCity?: string }> = ({ initialCity = 'Pune' }) => {
  const [city, setCity] = useState(initialCity);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWeather = async (targetCity: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/weather/?location=${encodeURIComponent(targetCity)}`);
      setWeather(res.data);
    } catch (e) {
      console.warn("Failed to fetch weather:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  return (
    <div className="bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-teal-500/10 border border-blue-200 dark:border-blue-900/60 rounded-2xl p-5 shadow-sm backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
            {weather?.location || city}
          </span>
        </div>
        <button
          onClick={() => fetchWeather(city)}
          disabled={loading}
          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-white/40 transition-colors"
          title="Refresh Live Weather"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {weather && (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {weather.temperature_c}°C
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Feels like {weather.apparent_temperature_c}°C • {weather.condition}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-300">
              <Sun className="w-6 h-6 animate-pulse" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5 bg-white/60 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
              <Droplets className="w-3.5 h-3.5 text-teal-500" />
              <span>Humidity: {weather.humidity_percent}%</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/60 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
              <Wind className="w-3.5 h-3.5 text-blue-500" />
              <span>Wind: {weather.wind_speed_kmh} km/h</span>
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Agricultural Advisory (कृषी सल्ला):</span>
            </div>
            <p className="text-emerald-700 dark:text-emerald-300/90 leading-relaxed">
              {weather.agricultural_advisory}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

