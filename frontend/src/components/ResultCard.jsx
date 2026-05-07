import Card from './Card';

const ResultCard = ({ title, children, className = '' }) => (
  <Card className={`p-6 ${className}`}>
    {title && <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>}
    {children}
  </Card>
);

export default ResultCard;
