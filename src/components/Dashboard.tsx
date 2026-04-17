import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain,
  Bell,
  AlertCircle,
  Zap,
  TrendingUp,
  Wallet,
  History,
  LayoutDashboard,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { TradingViewWidget } from './TradingViewWidget';
import { MentorPanel } from './MentorPanel';
import { PriceAlerts, PriceAlert } from './PriceAlerts';
import { market, MarketData, SUPPORTED_SYMBOLS } from '../services/market';
import { getMentorAdvice, getTradingSignal, getInteractiveLesson, buildTradingStrategy } from '../services/ai';
import { cn } from '../lib/utils';

export const Dashboard: React.FC = () => {
  const [activeSymbol, setActiveSymbol] = useState(SUPPORTED_SYMBOLS[0]);
  const [marketData, setMarketData] = useState<MarketData>(market.getData(SUPPORTED_SYMBOLS[0]));
  const [balance, setBalance] = useState(10000);
  const [positions, setPositions] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [advice, setAdvice] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('Trade');

  // Global Error Listener for 'Script error.' debugging
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      // Silence generic script errors that don't affect functionality
      if (event.message === 'Script error.') {
        console.warn('Silent cross-origin script error captured.');
        event.preventDefault(); // Stop it from bubbling and causing UI popups
        return;
      }
      console.error('Captured Global Error:', event.error || event.message);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  // Load alerts from local storage
  useEffect(() => {
    const saved = localStorage.getItem('price_alerts');
    if (saved) setAlerts(JSON.parse(saved));
  }, []);

  // Update market data loop and check alerts
  useEffect(() => {
    const interval = setInterval(() => {
      const data = market.getData(activeSymbol);
      setMarketData(data);
      
      // Alert logic
      setAlerts(prev => {
        const triggeredIds: string[] = [];
        const remaining = prev.filter(alert => {
          if (alert.symbol !== data.symbol) return true;
          
          const isTriggered = 
            (alert.condition === 'above' && data.price >= alert.targetPrice) ||
            (alert.condition === 'below' && data.price <= alert.targetPrice);
          
          if (isTriggered) {
            triggeredIds.push(alert.id);
            triggerNotification(alert, data.price);
            return false;
          }
          return true;
        });

        if (triggeredIds.length > 0) {
          localStorage.setItem('price_alerts', JSON.stringify(remaining));
          return remaining;
        }
        return prev;
      });

    }, 2000);
    return () => clearInterval(interval);
  }, [activeSymbol]);

  const triggerNotification = (alert: PriceAlert, currentPrice: number) => {
    // Play sound with fallback and safety
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.crossOrigin = "anonymous";
      audio.play().catch(e => {
        console.warn('Audio playback blocked or failed:', e.message);
        // Fallback to visual only or a simpler notification
      });
    } catch (e) {
      console.error('Failed to initialize notification audio:', e);
    }
    
    // Mentor explains the break
    const alertMsg = `${alert.symbol} ${alert.condition === 'above' ? 'উপরে' : 'নিচে'} ${alert.targetPrice.toFixed(4)} প্রাইস টাচ করেছে। বর্তমান প্রাইস ${currentPrice.toFixed(4)}। মার্কেট চেক করুন!`;
    setAdvice(alertMsg);
  };

  const addAlert = (targetPrice: number, condition: 'above' | 'below') => {
    const newAlert: PriceAlert = {
      id: Date.now().toString(),
      symbol: activeSymbol,
      targetPrice,
      condition,
      createdAt: Date.now(),
    };
    const updated = [...alerts, newAlert];
    setAlerts(updated);
    localStorage.setItem('price_alerts', JSON.stringify(updated));
  };

  const removeAlert = (id: string) => {
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    localStorage.setItem('price_alerts', JSON.stringify(updated));
  };

  // Request Mentor Advice when price changes significantly or on start
  const requestAdvice = async () => {
    setIsThinking(true);
    setErrorStatus(null);
    try {
      const resp = await getMentorAdvice(marketData, balance, positions);
      setAdvice(resp);
    } catch (e: any) {
      console.error(e);
      if (e?.message?.includes('RESOURCE_EXHAUSTED') || e?.status === 429) {
        setErrorStatus("কোটা শেষ হয়ে গেছে! অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন। (Quota Exhausted)");
      } else {
        setErrorStatus("একটি সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন। (Script/Network Error)");
      }
    } finally {
      setIsThinking(false);
    }
  };

  const requestSignal = async () => {
    setIsThinking(true);
    setErrorStatus(null);
    try {
      const resp = await getTradingSignal(marketData);
      setAdvice(resp);
    } catch (e: any) {
      console.error(e);
      if (e?.message?.includes('RESOURCE_EXHAUSTED') || e?.status === 429) {
        setErrorStatus("কোটা শেষ হয়ে গেছে! (Quota Exhausted)");
      } else {
        setErrorStatus("সিগন্যাল জেনারেট করতে সমস্যা হয়েছে।");
      }
    } finally {
      setIsThinking(false);
    }
  };

  const requestLesson = async () => {
    setIsThinking(true);
    setErrorStatus(null);
    try {
      const resp = await getInteractiveLesson();
      setAdvice(resp);
    } catch (e: any) {
      console.error(e);
      setErrorStatus("লেসন লোড করতে সমস্যা হয়েছে।");
    } finally {
      setIsThinking(false);
    }
  };

  const requestStrategy = async () => {
    setIsThinking(true);
    setErrorStatus(null);
    try {
      const resp = await buildTradingStrategy("High probability Scalping strategy", marketData);
      setAdvice(resp);
    } catch (e: any) {
      console.error(e);
      setErrorStatus("স্ট্র্যাটেজি তৈরি করতে সমস্যা হয়েছে।");
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    requestAdvice();
  }, [activeSymbol]);

  const handleTrade = (type: 'BUY' | 'SELL') => {
    const lotSize = 0.1;
    const margin = marketData.price * 1000 * lotSize;
    if (balance < margin) return;

    const newPosition = {
      id: Date.now(),
      symbol: marketData.symbol,
      type,
      entry: marketData.price,
      pnl: 0,
      timestamp: new Date().toLocaleTimeString(),
    };

    setPositions([...positions, newPosition]);
    setBalance(prev => prev - 10); // Commission simulation
  };

  const closePosition = (id: number) => {
    setPositions(positions.filter(p => p.id !== id));
  };

  return (
    <div className="flex flex-col h-screen bg-brand-bg text-brand-text-main font-sans overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-brand-border flex items-center justify-between px-6 bg-brand-surface sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-brand-accent/10 p-1.5 rounded-lg">
            <TrendingUp size={20} className="text-brand-accent" />
          </div>
          <h1 className="font-bold text-lg tracking-tight text-white flex items-center gap-2">
            FOREXAI <span className="text-brand-text-dim font-normal text-xs tracking-widest border-l border-brand-border pl-2 uppercase">Elite Terminal</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
               <span className="text-[9px] text-brand-text-dim uppercase tracking-widest font-bold">Available Equity</span>
               <span className="text-brand-accent font-mono text-sm leading-none font-bold">${balance.toLocaleString()}</span>
            </div>
            <div className="h-8 w-px bg-brand-border" />
            <button className="bg-brand-accent text-brand-bg px-5 py-1.5 rounded-md text-xs font-bold hover:brightness-110 transition-all active:scale-95 shadow-[0_0_20px_rgba(0,255,136,0.15)]">
              DEPOSIT
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Market Watch Sidebar */}
        <div className="w-72 border-r border-brand-border bg-brand-surface flex flex-col shrink-0">
          <div className="p-4 border-b border-brand-border flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest font-bold text-brand-text-dim">Market Watch</span>
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
              <span className="text-[9px] text-brand-accent font-bold uppercase">Live</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {SUPPORTED_SYMBOLS.map(sym => {
              const data = market.getData(sym);
              const isUp = data.change >= 0;
              return (
                <button
                  key={sym}
                  onClick={() => setActiveSymbol(sym)}
                  className={cn(
                    "w-full px-4 py-3.5 border-b border-brand-border/50 flex justify-between items-center transition-all group relative",
                    activeSymbol === sym ? "bg-brand-accent/5" : "hover:bg-white/5"
                  )}
                >
                  {activeSymbol === sym && (
                    <motion.div layoutId="active-bar" className="absolute left-0 w-1 h-2/3 bg-brand-accent rounded-r-full" />
                  )}
                  <div className="text-left">
                    <div className={cn("text-xs font-bold transition-colors", activeSymbol === sym ? "text-brand-accent" : "text-white")}>{sym}</div>
                    <div className="text-[9px] text-brand-text-dim font-mono">{data.timestamp}</div>
                  </div>
                  <div className="text-right">
                    <div className={cn("text-sm font-mono font-bold leading-none mb-1", isUp ? "text-brand-accent" : "text-brand-danger")}>
                      {data.price.toFixed(sym.includes('JPY') ? 2 : 4)}
                    </div>
                    <div className={cn("text-[10px] font-mono font-medium", isUp ? "text-brand-accent/60" : "text-brand-danger/60")}>
                      {isUp ? '▲' : '▼'} {Math.abs(data.changePercent).toFixed(2)}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Detailed Analysis */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-brand-bg relative no-scrollbar">
          <div className="p-6 flex flex-col gap-6">
            {/* Header HUD Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
               <StatCard 
                 label="Last Price" 
                 value={marketData.price.toFixed(4)} 
                 change={marketData.changePercent}
                 type="price"
               />
               <StatCard 
                 label="Trend Analysis" 
                 value={marketData.trend} 
                 type="text"
               />
               <StatCard 
                 label="Active Positions" 
                 value={positions.length.toString()} 
                 type="badge"
               />
               <StatCard 
                 label="Confidence Score" 
                 value="High (99.2%)" 
                 type="status"
               />
            </div>

            {/* Main Interactive Row */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 flex flex-col gap-6">
                <TradingViewWidget symbol={marketData.symbol} />
                
                {/* Positions Management */}
                <div className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden botanical-shadow">
                  <div className="flex bg-brand-border/20 px-2">
                    <TabButton active={activeTab === 'Trade'} onClick={() => setActiveTab('Trade')} label="Open Positions" />
                    <TabButton active={activeTab === 'History'} onClick={() => setActiveTab('History')} label="Execution History" />
                  </div>
                  
                  <div className="p-4">
                    {positions.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                         <div className="w-12 h-12 rounded-full bg-brand-border/30 flex items-center justify-center text-brand-text-dim mb-4">
                            <History size={24} />
                         </div>
                         <p className="text-sm text-brand-text-dim">No active positions detected in the current session.</p>
                         <button onClick={requestAdvice} className="mt-4 text-xs text-brand-accent hover:underline flex items-center gap-1">
                           <Brain size={14} /> Analyze for potential setups
                         </button>
                      </div>
                    ) : (
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="text-brand-text-dim uppercase text-[10px] tracking-widest border-b border-brand-border">
                            <th className="pb-3 font-bold pl-2">Asset</th>
                            <th className="pb-3 font-bold">Type</th>
                            <th className="pb-3 font-bold">Entry Price</th>
                            <th className="pb-3 font-bold">P&L (Est)</th>
                            <th className="pb-3 font-bold text-right pr-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border/50">
                          {positions.map(p => (
                            <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                              <td className="py-4 pl-2 text-white font-bold">{p.symbol}</td>
                              <td className="py-4">
                                <span className={cn(
                                  "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", 
                                  p.type === 'BUY' ? "bg-brand-accent/10 text-brand-accent" : "bg-brand-danger/10 text-brand-danger"
                                )}>
                                  {p.type}
                                </span>
                              </td>
                              <td className="py-4 font-mono font-medium">{p.entry.toFixed(4)}</td>
                              <td className="py-4">
                                <span className="text-brand-accent font-mono">+$24.50</span>
                              </td>
                              <td className="py-4 text-right pr-2">
                                <button 
                                  onClick={() => closePosition(p.id)} 
                                  className="bg-brand-danger/10 text-brand-danger hover:bg-brand-danger hover:text-white px-3 py-1 rounded transition-all text-[10px] font-bold"
                                >
                                  CLOSE
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>

              {/* Insights & Tools Column */}
              <div className="xl:col-span-4 flex flex-col gap-6">
                {/* Mentor AI */}
                <MentorPanel 
                  advice={advice} 
                  isThinking={isThinking} 
                  onAnalysis={requestAdvice}
                  onSignal={requestSignal}
                  onLesson={requestLesson}
                  onStrategy={requestStrategy}
                />

                {errorStatus && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-brand-danger/10 border border-brand-danger/30 text-brand-danger p-4 rounded-xl flex items-start gap-3 shadow-lg"
                  >
                    <AlertCircle size={20} className="shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold uppercase tracking-wider leading-none">System Alert</span>
                      <p className="text-[11px] leading-relaxed opacity-90">{errorStatus}</p>
                    </div>
                  </motion.div>
                )}

                {/* Price Alerts */}
                <PriceAlerts 
                  currentSymbol={activeSymbol} 
                  currentPrice={marketData.price} 
                  alerts={alerts}
                  onAddAlert={addAlert}
                  onRemoveAlert={removeAlert}
                />

                {/* Execution Card */}
                <div className="bg-brand-surface border border-brand-border rounded-xl p-6 botanical-shadow">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-brand-text-dim">Execution Engine</span>
                    <Zap size={14} className="text-brand-accent" />
                  </div>
                  
                  <div className="flex gap-3 mb-6">
                    <button 
                      onClick={() => handleTrade('BUY')}
                      className="flex-1 bg-brand-accent/5 hover:bg-brand-accent/10 border border-brand-accent/30 rounded-xl p-5 transition-all group active:scale-95 text-left"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-brand-accent text-xs font-bold tracking-widest">BUY</span>
                        <ArrowUpRight className="text-brand-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" size={18} />
                      </div>
                      <div className="text-white text-2xl font-mono font-bold leading-none">{marketData.price.toFixed(4)}</div>
                    </button>
                    <button 
                      onClick={() => handleTrade('SELL')}
                      className="flex-1 bg-brand-danger/5 hover:bg-brand-danger/10 border border-brand-danger/30 rounded-xl p-5 transition-all group active:scale-95 text-left"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-brand-danger text-xs font-bold tracking-widest">SELL</span>
                        <ArrowDownRight className="text-brand-danger transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" size={18} />
                      </div>
                      <div className="text-white text-2xl font-mono font-bold leading-none">{(marketData.price - 0.0001).toFixed(4)}</div>
                    </button>
                  </div>

                  <div className="space-y-3 px-1">
                    <ExecutionDetail label="Trade Volume" value="1.00 Standard Lot" />
                    <ExecutionDetail label="Est. Margin" value="$1,000.00" />
                    <ExecutionDetail label="Leverage Applied" value="1:100" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, change, type }: any) => {
  const isUp = change >= 0;
  return (
    <div className="bg-brand-surface border border-brand-border rounded-xl p-4 transition-all hover:bg-white/[0.02]">
      <div className="text-[10px] uppercase tracking-widest font-bold text-brand-text-dim mb-2">{label}</div>
      <div className="flex items-end gap-2">
        <div className={cn(
          "text-xl font-mono font-bold leading-none",
          type === "price" ? (isUp ? "text-brand-accent" : "text-brand-danger") : "text-white"
        )}>
          {value}
        </div>
        {change !== undefined && (
          <div className={cn("text-[10px] font-mono leading-none mb-0.5", isUp ? "text-brand-accent" : "text-brand-danger")}>
            {isUp ? '+' : ''}{change.toFixed(2)}%
          </div>
        )}
      </div>
    </div>
  );
};

const ExecutionDetail = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-center text-[10px]">
    <span className="text-brand-text-dim font-medium uppercase tracking-wider">{label}</span>
    <span className="text-white font-mono font-bold">{value}</span>
  </div>
);

const TabButton = ({ active, onClick, label }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "px-6 py-3 text-[10px] uppercase font-bold tracking-widest border-b-2 transition-all relative",
      active ? "text-brand-accent border-brand-accent bg-brand-accent/5" : "text-brand-text-dim border-transparent hover:text-brand-text-main"
    )}
  >
    {label}
  </button>
);
