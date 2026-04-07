import { Info } from 'lucide-react';
import { colors } from '../../constants/colors';

export function UpdateBanner() {
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 1);

  const formatDate = (date) => {
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 mb-4 rounded-lg"
      style={{
        backgroundColor: colors.tealBackground,
        borderLeft: `4px solid ${colors.secondary}`,
      }}
    >
      <Info className="w-5 h-5 flex-shrink-0" style={{ color: colors.secondary }} />
      <p className="text-sm" style={{ color: colors.primary }}>
        <span className="font-semibold">Important Notice:</span> All updates made today will take
        effect on <span className="font-semibold">{formatDate(nextDay)}</span> at 6:00 AM.
      </p>
    </div>
  );
}
