import './KPICards.css';

function KPICards({ averages }) {
  const formatValue = (value) => {
    if (value === null || value === undefined) return 'N/A';
    return value.toFixed(2);
  };

  const kpiData = [
    { label: 'NPS Score', value: averages.NPS_Score, max: 10 },
    { label: 'Overall Satisfaction', value: averages.Overall_Satisfaction, max: 5 },
    { label: 'Agent Mode Rating', value: averages.Agent_Mode_Rating, max: 5 },
    { label: 'Code Completion Rating', value: averages.Code_Completion_Rating, max: 5 },
    { label: 'Chat Edit Rating', value: averages.Chat_Edit_Rating, max: 5 },
    { label: 'Next Edit Suggestions Rating', value: averages.Next_Edit_Suggestions_Rating, max: 5 },
    { label: 'Model Choice Rating', value: averages.Model_Choice_Rating, max: 5 },
    { label: 'Enterprise Features Rating', value: averages.Enterprise_Features_Rating, max: 5 },
    { label: 'Performance Rating', value: averages.Performance_Rating, max: 5 },
    { label: 'Ease of Use Rating', value: averages.Ease_of_Use_Rating, max: 5 }
  ];

  return (
    <div className="kpi-cards">
      {kpiData.map((kpi, index) => (
        <div key={index} className="kpi-card">
          <div className="kpi-label">{kpi.label}</div>
          <div className="kpi-value">{formatValue(kpi.value)}</div>
          {kpi.value !== null && (
            <div className="kpi-max">/ {kpi.max}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export default KPICards;

