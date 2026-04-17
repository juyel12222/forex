import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface TradingChartProps {
  data: { time: string; price: number }[];
  symbol: string;
}

export const TradingChart: React.FC<TradingChartProps> = ({ data, symbol }) => {
  const min = Math.min(...data.map(d => d.price)) * 0.9999;
  const max = Math.max(...data.map(d => d.price)) * 1.0001;

  return (
    <div className="h-64 w-full bg-[#1e222d] rounded-lg p-2 border border-[#2a2e39]">
      <div className="flex justify-between items-center mb-2 px-2">
        <span className="text-gray-400 text-xs font-mono uppercase">{symbol} Live Feed</span>
        <span className="text-[#00ff88] text-xs font-mono animate-pulse">● LIVE</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2e39" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#4a4e59" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            domain={[min, max]} 
            stroke="#4a4e59" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
            orientation="right"
            tickFormatter={(val) => val.toFixed(4)}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e222d', border: '1px solid #2a2e39', fontSize: '12px', color: '#fff' }}
            itemStyle={{ color: '#00ff88' }}
            labelStyle={{ color: '#4a4e59' }}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#00ff88" 
            strokeWidth={2} 
            dot={false}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
