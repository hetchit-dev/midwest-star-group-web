import { ChevronDown, ChevronUp } from "lucide-react";

const YesterdaySummary = ({ yesterdayLog, yesterdayCategoryLogs, isOpen, onToggle }) => {
  const heading = yesterdayLog === null
    ? "Keep going to earn more today!"
    : yesterdayLog.paymentAmount
      ? "Well done yesterday!"
      : "You almost did it yesterday!";

  return (
    <div className="mb-8">
      <button
        className="w-full flex items-center justify-between p-4 bg-surface border border-border rounded-t-lg text-left focus:outline-none"
        onClick={onToggle}
      >
        <span className="text-primary-700 font-bold text-base">{heading}</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-primary-700 shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-primary-700 shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="border border-t-0 border-border rounded-b-lg p-4 bg-background space-y-3 max-h-52 overflow-y-auto">
          {yesterdayLog !== null ? (
            <p className="text-sm text-muted-dark">
              {yesterdayLog.paymentRecorded && yesterdayLog.paymentAmount
                ? `Great work! You earned $${yesterdayLog.paymentAmount} yesterday by completing all categories.`
                : "You did not complete all categories yesterday. Keep going to earn more today!"}
            </p>
          ) : (
            <p className="text-sm text-muted-dark">
              No log found for yesterday. Let's make today productive!
            </p>
          )}

          {yesterdayCategoryLogs.length > 0 && (
            <div className="space-y-2 mt-2">
              {yesterdayCategoryLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border border-border rounded-lg bg-surface"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {log.category?.title || log.category?.name || "Category"}
                    </p>
                    <p className="text-xs text-muted-dark">
                      {log.answered || 0}/{log.total || 0} completed
                    </p>
                  </div>
                  {log.isPaid && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Paid
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default YesterdaySummary;
