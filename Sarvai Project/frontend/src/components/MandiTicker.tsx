import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { TrendingUp, TrendingDown, Minus, Store } from 'lucide-react';

interface MandiItem {
  commodity: string;
  variety: string;
  market: string;
  state: string;
  modal_price: number;
  unit: string;
  trend: string;
  change_percent: number;
}

export const MandiTicker: React.FC = () => {
  const [rates, setRates] = useState<MandiItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/mandi/rates')
      .then(res => setRates(res.data.rates || []))
      .catch(e => console.warn("Failed to load mandi rates:", e))
      .finally(() => setLoading(false));
  }, []);

  if (loading || rates.length === 0) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white overflow-hidden shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Live APMC Mandi Market Intelligence (आजचे बाजारभाव)
          </span>
        </div>
        <span className="text-[10px] text-slate-400">Real-time Arrivals</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {rates.slice(0, 4).map((item, idx) => (
          <div
            key={idx}
            className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60 hover:border-slate-600 transition-colors"
          >
            <div className="text-xs font-semibold text-slate-200 truncate">
              {item.commodity}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {item.market}, {item.state}
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-base font-extrabold text-white">
                ₹{item.modal_price}
              </span>
              <span className={`flex items-center text-[10px] font-bold ${
                item.trend === 'up' ? 'text-emerald-400' : item.trend === 'down' ? 'text-rose-400' : 'text-slate-400'
              }`}>
                {item.trend === 'up' && <TrendingUp className="w-3 h-3 mr-0.5" />}
                {item.trend === 'down' && <TrendingDown className="w-3 h-3 mr-0.5" />}
                {item.trend === 'stable' && <Minus className="w-3 h-3 mr-0.5" />}
                {item.change_percent}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

