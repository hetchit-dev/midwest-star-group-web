const ProgressBar = ({ value, variant }) => {
  const styles = {
    success: 'bg-primary-600',
    primary: 'bg-primary-400',
    muted: 'bg-muted-dark',
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${value === 0 ? 'bg-muted-dark opacity-20' : styles[variant]}`}
          style={{ width: value === 0 ? '100%' : `${value}%` }}
        />
      </div>
      <span className="text-xs text-muted-dark w-8 text-right shrink-0">
        {value}%
      </span>
    </div>
  );
};

export default ProgressBar;