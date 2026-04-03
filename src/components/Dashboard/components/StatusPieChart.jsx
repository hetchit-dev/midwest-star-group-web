import { useNavigate } from 'react-router';
import { PieChart, Pie, ResponsiveContainer, Tooltip } from 'recharts';

const RADIAN = Math.PI / 180;

const ALL_STATUSES = [
  { name: 'Completed', key: 'completed', statusParam: 'completed', color: '#357074' },
  { name: 'In Progress', key: 'started', statusParam: 'started', color: '#5f9699' },
  { name: 'Not Started', key: 'notStarted', statusParam: 'not-started', color: '#607d8b' },
];

const STATUS_PARAM_BY_NAME = Object.fromEntries(
  ALL_STATUSES.map((s) => [s.name, s.statusParam]),
);

const renderCustomLabel = ({ cx, cy, midAngle, outerRadius, name, percent }) => {
  const radius = outerRadius + 30;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill={
        name === 'Completed'
          ? '#357074'
          : name === 'In Progress'
            ? '#5f9699'
            : '#607d8b'
      }
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      style={{ fontSize: '12px', fontWeight: '600' }}
    >
      {`${name}: ${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-md px-3 py-2 text-sm shadow-md">
      <span className="font-medium text-primary-700">{name}:</span>{' '}
      <span className="text-muted-dark">{value}</span>
    </div>
  );
};

export default function StatusPieChart({ stats }) {
  const navigate = useNavigate();

  const handleSliceClick = ({ name }) => {
    const param = STATUS_PARAM_BY_NAME[name];
    navigate(param ? `/logs?status=${param}` : '/logs');
  };

  const allData = ALL_STATUSES.map((s) => ({
    name: s.name,
    value: stats[s.key]?.length ?? 0,
    fill: s.color,
  }));

  const total = allData.reduce((sum, d) => sum + d.value, 0);
  const chartData = allData.filter((d) => d.value > 0);

  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-primary-700">
          Status Distribution
        </h3>
        <button
          onClick={() => navigate('/logs')}
          className="px-3 py-1.5 rounded-md text-xs font-semibold border border-primary-500 text-primary-500 hover:bg-primary-50 transition-colors"
        >
          View Logs
        </button>
      </div>

      {total === 0 ? (
        <div className="flex items-center justify-center h-75 text-muted-dark text-sm">
          No inspection data for today
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomLabel}
                outerRadius={80}
                dataKey="value"
                onClick={handleSliceClick}
                style={{ cursor: 'pointer' }}
              />
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-xs text-center text-muted-dark mt-2">
            Click on a slice to view detailed logs
          </p>
        </>
      )}
    </div>
  );
}