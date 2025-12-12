import KPICards from './KPICards';
import DistributionCharts from './DistributionCharts';
import './AnalyticsSection.css';

function AnalyticsSection({ analytics }) {
  return (
    <div className="analytics-section">
      <h2>Analytics</h2>
      
      <KPICards averages={analytics.averages} />
      
      <DistributionCharts distributions={analytics.distributions} />
    </div>
  );
}

export default AnalyticsSection;

