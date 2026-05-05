const PageHeader = ({ title, subtitle }) => (
  <div className="mb-6">
    <h1 className="text-3xl sm:text-4xl font-semibold text-primary-700 tracking-tight">
      {title}
    </h1>
    {subtitle && (
      <p className="text-sm text-muted-dark mt-1">{subtitle}</p>
    )}
  </div>
);

export default PageHeader;
