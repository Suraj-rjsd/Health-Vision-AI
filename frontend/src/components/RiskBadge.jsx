import { getRiskBadgeClass, getRiskLabel } from '../utils/helpers';

const RiskBadge = ({ level, className = '' }) => {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getRiskBadgeClass(level)} ${className}`}>
      {getRiskLabel(level)}
    </span>
  );
};

export default RiskBadge;
