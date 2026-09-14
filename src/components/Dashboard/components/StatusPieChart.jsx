import { useNavigate } from 'react-router';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const ALL_STATUSES = [
  { name: 'Completed', key: 'completed', statusParam: 'completed', color: '#357074' },
  { name: 'In Progress', key: 'started', statusParam: 'started', color: '#5f9699' },
  { name: 'Not Started', key: 'notStarted', statusParam: 'not-started', color: '#607d8b' },
];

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

  const goToStatus = (statusParam) => {
    navigate(statusParam ? `/logs?status=${statusParam}` : '/logs');
  };

  const allData = ALL_STATUSES.map((s) => ({
    name: s.name,
    value: stats[s.key]?.length ?? 0,
    fill: s.color,
    statusParam: s.statusParam,
  }));

  const total = allData.reduce((sum, d) => sum + d.value, 0);
  const chartData = allData.filter((d) => d.value > 0);

  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <h3 className="text-lg font-semibold text-primary-700">
          Status Distribution
        </h3>
        <button
          onClick={() => goToStatus()}
          className="px-3 py-1.5 rounded-md text-xs font-semibold border border-primary-500 text-primary-500 hover:bg-primary-50 transition-colors"
        >
          View Logs
        </button>
      </div>

      {total === 0 ? (
        <div className="flex flex-1 items-center justify-center min-h-[220px] text-muted-dark text-sm">
          No inspection data for today
        </div>
      ) : (
        <>
          {/* No on-chart radiating labels — on narrow/mobile widths they
              overflow the SVG and get clipped. A legend below reads reliably
              at any width instead. */}
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="55%"
                  outerRadius="80%"
                  onClick={(entry) => goToStatus(entry.statusParam)}
                  style={{ cursor: 'pointer' }}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0">
            {allData.map((d) => (
              <button
                key={d.name}
                type="button"
                onClick={() => goToStatus(d.statusParam)}
                disabled={d.value === 0}
                className="flex items-center gap-2 p-2 rounded-md border border-border bg-background text-left hover:bg-primary-50 transition-colors disabled:opacity-50 disabled:hover:bg-background disabled:cursor-default"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: d.fill }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-primary-700 truncate">
                    {d.name}
                  </span>
                  <span className="block text-xs text-muted-dark">
                    {d.value} ({total > 0 ? Math.round((d.value / total) * 100) : 0}%)
                  </span>
                </span>
              </button>
            ))}
          </div>

          <p className="text-xs text-center text-muted-dark mt-3 shrink-0">
            Click a slice or status to view detailed logs
          </p>
        </>
      )}
    </div>
  );
}
