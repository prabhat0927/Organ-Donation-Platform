import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Map as MapIcon,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Calendar,
  Activity
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { cn } from '../lib/utils';

const DemandAnalysis = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/analytics');
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={40} />
        <p className="text-gray-400 font-medium">Analyzing Demand Patterns...</p>
      </div>
    );
  }

  const combinedData = [
    ...data.history.map((h: any) => ({ ...h, type: 'actual' })),
    ...data.predictions.map((p: any) => ({ month: p.month, demand: p.predictedDemand, type: 'predicted' }))
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Demand Analysis</h1>
          <p className="text-gray-400">Predictive insights and regional organ demand trends.</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 flex items-center gap-2">
            <Calendar size={16} className="text-blue-500" />
            <span className="text-sm font-medium">Last 6 Months</span>
          </div>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-[#151619] rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp size={80} />
          </div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Current Shortage</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold">{data.summary.currentShortage}</h3>
            <span className="text-red-500 text-sm font-bold flex items-center">
              <ArrowUpRight size={16} /> +12%
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-4">Unmatched recipients across all regions</p>
        </div>

        <div className="p-6 bg-[#151619] rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity size={80} />
          </div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Critical Need</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-red-500">{data.summary.criticalOrgan}</h3>
          </div>
          <p className="text-xs text-gray-400 mt-4">Highest demand-to-supply gap identified</p>
        </div>

        <div className="p-6 bg-blue-600 rounded-3xl text-white shadow-xl shadow-blue-600/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <BarChart3 size={80} />
          </div>
          <p className="text-sm font-medium text-blue-100 uppercase tracking-wider mb-2">Projected (Q2)</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold">{data.summary.projectedShortage}</h3>
            <span className="text-blue-200 text-sm font-bold flex items-center">
              <ArrowUpRight size={16} /> +50%
            </span>
          </div>
          <p className="text-xs text-blue-100 mt-4">Estimated shortage by June 2024</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Demand Trend Chart */}
        <div className="p-8 bg-[#151619] rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="text-blue-500" size={20} />
              Demand vs Supply Trend
            </h3>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                <span className="text-gray-400">Demand</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-gray-400">Supply</span>
              </div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={combinedData}>
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSupply" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1b1e', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="demand" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorDemand)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="supply" 
                  stroke="#22c55e" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorSupply)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex items-start gap-3">
            <AlertTriangle className="text-blue-500 shrink-0" size={18} />
            <p className="text-xs text-gray-400 leading-relaxed">
              <span className="text-blue-400 font-bold">Insight:</span> Demand is outpacing supply by an average of 15% month-over-month. Predictive models suggest a critical shortage in Q2 if donor registration rates remain constant.
            </p>
          </div>
        </div>

        {/* Regional Distribution */}
        <div className="p-8 bg-[#151619] rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <MapIcon className="text-purple-500" size={20} />
              Regional Demand Heatmap
            </h3>
          </div>

          <div className="space-y-6">
            {data.regionalDemand.map((region: any) => (
              <div key={region.region} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-gray-300">{region.region}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{region.demand} Cases</span>
                    {region.trend === 'up' ? (
                      <TrendingUp size={14} className="text-red-500" />
                    ) : region.trend === 'down' ? (
                      <TrendingDown size={14} className="text-green-500" />
                    ) : (
                      <div className="w-3 h-[2px] bg-gray-500" />
                    )}
                  </div>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(region.demand / 30) * 100}%` }}
                    className={cn(
                      "h-full rounded-full",
                      region.trend === 'up' ? "bg-red-500" : region.trend === 'down' ? "bg-green-500" : "bg-blue-500"
                    )}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center">
              <div className="text-2xl font-bold text-red-500">Delhi NCR</div>
              <div className="text-xs text-gray-500 uppercase font-bold mt-1">Highest Demand</div>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center">
              <div className="text-2xl font-bold text-green-500">Ahmedabad</div>
              <div className="text-xs text-gray-500 uppercase font-bold mt-1">Best Supply Ratio</div>
            </div>
          </div>
        </div>
      </div>

      {/* Prediction Table */}
      <div className="p-8 bg-[#151619] rounded-3xl border border-white/5">
        <h3 className="text-xl font-bold mb-6">Future Projections (AI-Driven)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5">
                <th className="pb-4 font-medium text-gray-500 text-sm uppercase tracking-wider">Month</th>
                <th className="pb-4 font-medium text-gray-500 text-sm uppercase tracking-wider">Predicted Demand</th>
                <th className="pb-4 font-medium text-gray-500 text-sm uppercase tracking-wider">Confidence Level</th>
                <th className="pb-4 font-medium text-gray-500 text-sm uppercase tracking-wider">Action Required</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.predictions.map((p: any, i: number) => (
                <tr key={p.month} className="group hover:bg-white/5 transition-colors">
                  <td className="py-4 font-medium">{p.month}</td>
                  <td className="py-4 text-blue-400 font-bold">{p.predictedDemand}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <div key={star} className={cn("w-1.5 h-4 rounded-full", star <= (5 - i) ? "bg-blue-500" : "bg-white/10")} />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">{95 - i * 5}%</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                      i === 0 ? "bg-red-500/10 text-red-500" : "bg-orange-500/10 text-orange-500"
                    )}>
                      {i === 0 ? 'Urgent Awareness' : 'Strategic Planning'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default DemandAnalysis;
