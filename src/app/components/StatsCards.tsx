interface StatsCardsProps {
  totalDays: number;
  rateThisMonth: number;
  bestMonth: string;
  color: string;
}

export function StatsCards({ totalDays, rateThisMonth, bestMonth, color }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-slate-600 mb-2">Total Days This Year</div>
        <div className="text-5xl mb-1" style={{ color }}>{totalDays}</div>
        <div className="text-slate-500 text-sm">days completed</div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-slate-600 mb-2">Rate This Month</div>
        <div className="text-5xl text-blue-600 mb-1">{rateThisMonth}%</div>
        <div className="text-slate-500 text-sm">current window</div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-slate-600 mb-2">Best Month</div>
        <div className="text-2xl text-purple-600 mb-1">{bestMonth}</div>
        <div className="text-slate-500 text-sm">something to beat</div>
      </div>
    </div>
  );
}