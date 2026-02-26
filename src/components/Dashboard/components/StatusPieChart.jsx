import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function StatusPieChart({ stats }) {
  const data = [
    { name: 'Completed', value: stats.completed.length, color: '#357074' },
    { name: 'In Progress', value: stats.started.length, color: '#5f9699' },
    { name: 'Not Started', value: stats.notStarted.length, color: '#607d8b' },
  ];

  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm">
      <h3 className="text-lg font-semibold text-primary-700 mb-6">
        Status Distribution
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            outerRadius={90}
            label={({ name, percent }) =>
              `${name} (${(percent * 100).toFixed(0)}%)`
            }
            fill={data.color}
            isAnimationActive={true}
            // Dynamic slice colors without Cell
            style={{ outline: 'none' }}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
