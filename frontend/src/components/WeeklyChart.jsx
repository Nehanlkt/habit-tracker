// src/components/WeeklyChart.jsx
// Bar chart showing how many habits were completed each day this week.
// Uses Recharts library.

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useHabits } from '../context/HabitContext';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#818cf8', '#c4b5fd', '#7c3aed', '#4f46e5'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-value">✅ {payload[0].value} completed</p>
      </div>
    );
  }
  return null;
};

const WeeklyChart = () => {
  const { weeklyData } = useHabits();

  return (
    <div className="chart-card">
      <h3 className="chart-title">📊 Weekly Progress</h3>
      <p className="chart-subtitle">Habits completed per day (last 7 days)</p>

      {weeklyData.length === 0 ? (
        <div className="chart-empty">No data yet — start completing habits! 💪</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="date" tick={{ fill: '#a78bfa', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: '#a78bfa', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139, 92, 246, 0.15)' }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {weeklyData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default WeeklyChart;
