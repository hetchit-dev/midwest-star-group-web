import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../firebase-config";

const TIMEZONE_OPTIONS = [
  "America/Toronto",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "UTC",
  "Europe/London",
  "Asia/Kolkata",
  "Australia/Sydney",
];

const Scheduler = () => {
  const [scheduledTime, setScheduledTime] = useState("");
  const [timeZoneSelect, setTimeZoneSelect] = useState("America/Toronto");
  const [customTimeZone, setCustomTimeZone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const displayTimeZone =
    timeZoneSelect === "custom" ? customTimeZone.trim() : timeZoneSelect;

  const scheduledCron = () => {
    if (!scheduledTime) return "";
    const [hour, minute] = scheduledTime.split(":");
    if (!hour || !minute) return "";
    return `${minute} ${hour} * * *`;
  };

  useEffect(() => {
    const fetchScheduleConfig = async () => {
      try {
        const configDoc = await getDoc(doc(db, "app-config", "schedule"));
        if (!configDoc.exists()) return;

        const data = configDoc.data();
        if (data?.scheduledTime) setScheduledTime(data.scheduledTime);
        if (data?.timeZone) {
          if (TIMEZONE_OPTIONS.includes(data.timeZone)) {
            setTimeZoneSelect(data.timeZone);
            setCustomTimeZone("");
          } else {
            setTimeZoneSelect("custom");
            setCustomTimeZone(data.timeZone);
          }
        }
      } catch (fetchError) {
        console.error("Failed to load scheduler config:", fetchError);
        setError("Unable to load schedule settings. Please refresh.");
      }
    };

    fetchScheduleConfig();
  }, []);

  const handleSave = async () => {
    setError("");
    setStatus("");

    if (!scheduledTime) {
      setError("Please choose a valid time.");
      return;
    }

    if (!displayTimeZone) {
      setError("Please provide a valid timezone.");
      return;
    }

    setIsSaving(true);

    try {
      await setDoc(
        doc(db, "app-config", "schedule"),
        {
          scheduledTime,
          timeZone: displayTimeZone,
          cron: scheduledCron(),
        },
        { merge: true },
      );
      setStatus("Scheduler settings updated successfully.");
    } catch (saveError) {
      console.error("Failed to save scheduler config:", saveError);
      setError("Unable to save schedule settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary-700">Scheduler</p>
            <h2 className="text-2xl font-semibold text-slate-900">
              Update run time and timezone
            </h2>
          </div>
          <div className="rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
            Admin only screen
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Scheduled time
            </span>
            <input
              type="time"
              value={scheduledTime}
              onChange={(event) => setScheduledTime(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 focus:border-primary-500 focus:outline-none"
            />
            <p className="mt-2 text-xs text-slate-500">
              This time is applied in the selected timezone.
            </p>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Time zone
            </span>
            <select
              value={timeZoneSelect}
              onChange={(event) => setTimeZoneSelect(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 focus:border-primary-500 focus:outline-none"
            >
              {TIMEZONE_OPTIONS.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
              <option value="custom">Custom time zone...</option>
            </select>
            {timeZoneSelect === "custom" && (
              <input
                type="text"
                value={customTimeZone}
                onChange={(event) => setCustomTimeZone(event.target.value)}
                placeholder="America/Toronto"
                className="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 focus:border-primary-500 focus:outline-none"
              />
            )}
            <p className="mt-2 text-xs text-slate-500">
              Use a valid IANA timezone string.
            </p>
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            {status && <p className="text-sm text-success">{status}</p>}
            {error && <p className="text-sm text-danger">{error}</p>}
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center justify-center rounded-2xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving…" : "Save scheduler settings"}
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">How this works</h3>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The backend scheduled functions poll every 5 minutes and use the saved
          schedule to decide when to run. Change the timezone or time here and
          the functions will start using the updated settings immediately.
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          FYI: scheduler changes may take at least 5 minutes to take effect.
        </p>
      </div>
    </div>
  );
};

export default Scheduler;
