const ProgressBar = ({
  value = 0,
  label,
  hint,
  colorClass = 'from-primary-500 to-teal-400',
  className = '',
}) => {
  const normalizedValue = Math.max(0, Math.min(100, value));

  return (
    <div className={`space-y-2 ${className}`}>
      {(label || hint) && (
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
          <span className="text-slate-400 dark:text-slate-500">{hint ?? `${normalizedValue}%`}</span>
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colorClass} transition-all duration-500`}
          style={{ width: `${normalizedValue}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
