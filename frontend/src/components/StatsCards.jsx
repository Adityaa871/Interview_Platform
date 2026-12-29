import { Radio, History } from "lucide-react";

export default function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  return (
    <div className="desk-stats">
      <div><Radio size={18} /><span>Open rooms</span><strong>{activeSessionsCount}</strong></div>
      <div><History size={18} /><span>Recent interviews</span><strong>{recentSessionsCount}</strong></div>
    </div>
  );
}
