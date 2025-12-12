import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './DistributionCharts.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C', '#8DD1E1'];

function DistributionCharts({ distributions }) {
  // Format NPS distribution
  const npsData = [
    { name: 'Detractors (0-6)', value: distributions.NPS_Score.detractors },
    { name: 'Passives (7-8)', value: distributions.NPS_Score.passives },
    { name: 'Promoters (9-10)', value: distributions.NPS_Score.promoters }
  ].filter(item => item.value > 0);

  // Format rating distributions
  const ratingFields = [
    'Overall_Satisfaction',
    'Agent_Mode_Rating',
    'Code_Completion_Rating',
    'Chat_Edit_Rating',
    'Next_Edit_Suggestions_Rating',
    'Model_Choice_Rating',
    'Enterprise_Features_Rating',
    'Performance_Rating',
    'Ease_of_Use_Rating'
  ];

  const formatRatingDistribution = (dist) => {
    return [
      { name: '1', value: dist[1] },
      { name: '2', value: dist[2] },
      { name: '3', value: dist[3] },
      { name: '4', value: dist[4] },
      { name: '5', value: dist[5] }
    ].filter(item => item.value > 0);
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p>{payload[0].name}: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="distribution-charts">
      <h3>Distributions</h3>
      
      <div className="chart-section">
        <h4>NPS Score Distribution</h4>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={npsData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {npsData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="rating-charts">
        {ratingFields.map((field, index) => {
          const data = formatRatingDistribution(distributions[field]);
          if (data.length === 0) return null;

          return (
            <div key={field} className="chart-section">
              <h4>{field.replace(/_/g, ' ')}</h4>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {data.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DistributionCharts;

