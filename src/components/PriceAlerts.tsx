import React, { useState } from 'react';
import { Bell, BellRing, X, Plus, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  createdAt: number;
}

interface PriceAlertsProps {
  currentSymbol: string;
  currentPrice: number;
  alerts: PriceAlert[];
  onAddAlert: (targetPrice: number, condition: 'above' | 'below') => void;
  onRemoveAlert: (id: string) => void;
}

export const PriceAlerts: React.FC<PriceAlertsProps> = ({
  currentSymbol,
  currentPrice,
  alerts,
  onAddAlert,
  onRemoveAlert,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [targetPrice, setTargetPrice] = useState(currentPrice.toFixed(4));
  const [condition, setCondition] = useState<'above' | 'below'>('above');

  const handleAdd = () => {
    const price = parseFloat(targetPrice);
    if (!isNaN(price)) {
      onAddAlert(price, condition);
      setIsOpen(false);
    }
  };

  const filteredAlerts = alerts.filter(a => a.symbol === currentSymbol);

  return (
    <div className="bg-brand-surface border border-brand-border rounded-xl p-5 botanical-shadow">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-brand-accent shadow-[0_0_8px_rgba(0,255,136,0.3)]" />
          <h3 className="text-[10px] uppercase tracking-widest font-bold text-white">Price Target System</h3>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
             "p-1.5 rounded-lg border border-brand-border transition-all hover:border-brand-accent/50",
             isOpen ? "bg-brand-accent/10 text-brand-accent" : "text-brand-text-dim hover:text-white"
          )}
        >
          {isOpen ? <X size={14} /> : <Plus size={14} />}
        </button>
      </div>

      {isOpen && (
        <div className="bg-brand-bg/50 border border-brand-border/50 rounded-lg p-4 mb-4 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setCondition('above')}
              className={cn(
                "py-2 rounded-lg text-[10px] font-bold border transition-all uppercase tracking-widest",
                condition === 'above' 
                  ? "bg-brand-accent/10 border-brand-accent/50 text-brand-accent" 
                  : "bg-transparent border-brand-border text-brand-text-dim hover:text-brand-text-main"
              )}
            >
              Above
            </button>
            <button 
              onClick={() => setCondition('below')}
              className={cn(
                "py-2 rounded-lg text-[10px] font-bold border transition-all uppercase tracking-widest",
                condition === 'below' 
                  ? "bg-brand-danger/10 border-brand-danger/50 text-brand-danger" 
                  : "bg-transparent border-brand-border text-brand-text-dim hover:text-brand-text-main"
              )}
            >
              Below
            </button>
          </div>
          <div className="flex gap-2">
            <input 
              type="number"
              step="0.0001"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="flex-1 bg-brand-bg border border-brand-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-accent font-mono"
            />
            <button 
              onClick={handleAdd}
              className="bg-brand-accent text-brand-bg px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all"
            >
              Set
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 border border-dashed border-brand-border/50 rounded-lg">
            <p className="text-[10px] text-brand-text-dim/50 uppercase tracking-widest">
              No active targets for {currentSymbol}
            </p>
          </div>
        ) : (
          filteredAlerts.map(alert => (
            <div 
              key={alert.id}
              className="group flex items-center justify-between p-3 rounded-lg bg-brand-bg/30 border border-brand-border/50 hover:bg-brand-bg/50 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  alert.condition === 'above' ? "bg-brand-accent shadow-[0_0_8px_rgba(0,255,136,0.3)]" : "bg-brand-danger shadow-[0_0_8px_rgba(255,74,74,0.3)]"
                )} />
                <div className="flex flex-col">
                  <span className="text-xs font-mono font-bold text-white leading-none mb-1">
                    {alert.targetPrice.toFixed(4)}
                  </span>
                  <span className="text-[9px] text-brand-text-dim font-bold uppercase tracking-tighter opacity-60">
                    Triggers when price is {alert.condition}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => onRemoveAlert(alert.id)}
                className="text-brand-text-dim hover:text-brand-danger p-1.5 rounded-md hover:bg-brand-danger/10 opacity-0 group-hover:opacity-100 transition-all"
              >
                <X size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
