const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { logger } = require("firebase-functions");

// firebase deploy --only functions # Deploy functions
// firebase deploy --only functions:helloWorld # Deploy specific function

initializeApp();
const db = getFirestore();

const DEFAULT_SCHEDULE_CRON = "20 17 * * *";
const DEFAULT_TIME_ZONE = "America/Toronto";
const SCHEDULE_CONFIG_PATH = "app-config/schedule"; // Firestore document for dynamic schedule
const POLL_SCHEDULE = "*/5 * * * *"; // Poll every 5 minutes and decide whether to run tasks
const millisecondsInAnHour = 3600000;

const lastRunFields = {
  categories: "lastRunDateCategories",
  questions: "lastRunDateQuestions",
  earnings: "lastRunDateUserEarnings",
  shifts: "lastRunDateDailyShifts",
};

async function getScheduleConfig() {
  try {
    const snapshot = await db.doc(SCHEDULE_CONFIG_PATH).get();

    if (!snapshot.exists) {
      logger.log(
        `No schedule config found at ${SCHEDULE_CONFIG_PATH}; using default cron "${DEFAULT_SCHEDULE_CRON}"`,
      );
      return {
        cron: DEFAULT_SCHEDULE_CRON,
        timeZone: DEFAULT_TIME_ZONE,
      };
    }

    const data = snapshot.data() || {};
    const config = {
      cron:
        typeof data.cron === "string" && data.cron.trim().length > 0
          ? data.cron.trim()
          : DEFAULT_SCHEDULE_CRON,
      scheduledTime:
        typeof data.scheduledTime === "string" &&
        data.scheduledTime.trim().length > 0
          ? data.scheduledTime.trim()
          : undefined,
      timeZone:
        typeof data.timeZone === "string" && data.timeZone.trim().length > 0
          ? data.timeZone.trim()
          : DEFAULT_TIME_ZONE,
      lastRunDateCategories: data.lastRunDateCategories || "",
      lastRunDateQuestions: data.lastRunDateQuestions || "",
      lastRunDateUserEarnings: data.lastRunDateUserEarnings || "",
      lastRunDateDailyShifts: data.lastRunDateDailyShifts || "",
    };

    logger.log(
      `Loaded schedule config: scheduledTime="${config.scheduledTime}", cron="${config.cron}", timeZone="${config.timeZone}"`,
    );

    return config;
  } catch (error) {
    logger.error(
      "Failed to load schedule config, falling back to defaults:",
      error,
    );
    return {
      cron: DEFAULT_SCHEDULE_CRON,
      timeZone: DEFAULT_TIME_ZONE,
    };
  }
}

function getTimePartsInZone(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
  }).formatToParts(date);

  const getPart = (type) => parts.find((part) => part.type === type)?.value;

  return {
    year: Number(getPart("year")),
    month: Number(getPart("month")),
    day: Number(getPart("day")),
    hour: Number(getPart("hour")),
    minute: Number(getPart("minute")),
    weekday: getPart("weekday"),
  };
}

function formatDateKey(parts) {
  return `${parts.year.toString().padStart(4, "0")}-${parts.month
    .toString()
    .padStart(2, "0")}-${parts.day.toString().padStart(2, "0")}`;
}

function parseScheduledTime(config) {
  if (config.scheduledTime) {
    const [hourText, minuteText] = config.scheduledTime.split(":");
    const hour = Number(hourText);
    const minute = Number(minuteText);

    if (
      Number.isInteger(hour) &&
      hour >= 0 &&
      hour <= 23 &&
      Number.isInteger(minute) &&
      minute >= 0 &&
      minute <= 59
    ) {
      logger.log(
        `parseScheduledTime: Parsed scheduledTime "${config.scheduledTime}" → hour=${hour}, minute=${minute}`,
      );
      return { hour, minute, dom: "*", month: "*", dow: "*" };
    }

    logger.error(
      `Invalid scheduledTime value in ${SCHEDULE_CONFIG_PATH}: "${config.scheduledTime}"`,
    );
    return null;
  }

  if (!config.cron) {
    logger.log(`parseScheduledTime: No scheduledTime or cron provided`);
    return null;
  }

  const parts = config.cron.trim().split(/\s+/);
  if (parts.length !== 5) {
    logger.error(
      `Invalid cron format in ${SCHEDULE_CONFIG_PATH}: "${config.cron}". Expected 5 fields.`,
    );
    return null;
  }

  const [minute, hour, dom, month, dow] = parts;
  const validField = (value) => value === "*" || /^\d+$/.test(value);

  if (![minute, hour, dom, month, dow].every(validField)) {
    logger.error(
      `Cron parsing only supports numeric values or "*". Got "${config.cron}"`,
    );
    return null;
  }

  logger.log(
    `parseScheduledTime: Parsed cron "${config.cron}" → hour=${hour}, minute=${minute}, dom=${dom}, month=${month}, dow=${dow}`,
  );

  return {
    minute: Number(minute),
    hour: Number(hour),
    dom,
    month,
    dow,
  };
}

function getWeekdayNumber(weekday) {
  const mapping = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
  };
  return mapping[weekday];
}

function matchesCronField(value, actual) {
  if (value === "*" || value === undefined) return true;
  return Number(value) === actual;
}

function shouldRunForToday(config, taskKey, now) {
  const timeZone = config.timeZone || DEFAULT_TIME_ZONE;
  const parts = getTimePartsInZone(now, timeZone);

  const schedule = parseScheduledTime(config);
  if (!schedule) {
    logger.error(
      `${taskKey}: Failed to parse schedule. config.scheduledTime="${config.scheduledTime}", config.cron="${config.cron}"`,
    );
    return false;
  }

  logger.log(
    `${taskKey}: Schedule parsed - hour=${schedule.hour}, minute=${schedule.minute}, current time=${parts.hour}:${String(parts.minute).padStart(2, "0")} in ${timeZone}`,
  );

  if (!matchesCronField(schedule.dom, parts.day)) {
    logger.log(
      `${taskKey}: DOM mismatch (schedule=${schedule.dom}, today=${parts.day})`,
    );
    return false;
  }
  if (!matchesCronField(schedule.month, parts.month)) {
    logger.log(
      `${taskKey}: Month mismatch (schedule=${schedule.month}, today=${parts.month})`,
    );
    return false;
  }

  if (schedule.dow !== "*" && schedule.dow !== undefined) {
    const dowNumber = Number(schedule.dow);
    if (Number.isInteger(dowNumber)) {
      if (dowNumber === 7) {
        if (parts.weekday !== "Sunday") {
          logger.log(
            `${taskKey}: DOW mismatch (schedule=Sunday, today=${parts.weekday})`,
          );
          return false;
        }
      } else if (dowNumber !== getWeekdayNumber(parts.weekday)) {
        logger.log(
          `${taskKey}: DOW mismatch (schedule=${dowNumber}, today=${getWeekdayNumber(parts.weekday)})`,
        );
        return false;
      }
    } else {
      logger.error(
        `Unsupported day-of-week value in cron "${config.cron}". Only numeric values are supported.`,
      );
      return false;
    }
  }

  const scheduledTotalMinutes = schedule.hour * 60 + schedule.minute;
  const currentTotalMinutes = parts.hour * 60 + parts.minute;
  const minutesSinceScheduled = currentTotalMinutes - scheduledTotalMinutes;

  const shouldRun = minutesSinceScheduled >= 0 && minutesSinceScheduled <= 5;

  if (!shouldRun) {
    if (minutesSinceScheduled < 0) {
      logger.log(
        `${taskKey}: Scheduled time not reached yet (scheduled ${schedule.hour}:${String(schedule.minute).padStart(2, "0")}, current ${parts.hour}:${String(parts.minute).padStart(2, "0")})`,
      );
    } else {
      logger.log(
        `${taskKey}: Outside 5-minute window (scheduled ${minutesSinceScheduled} minutes ago)`,
      );
    }
  }

  return shouldRun;
}

async function markTaskExecuted(taskKey, timeZone, now) {
  const parts = getTimePartsInZone(now, timeZone);
  const todayKey = formatDateKey(parts);
  const lastRunField = lastRunFields[taskKey];
  await db
    .doc(SCHEDULE_CONFIG_PATH)
    .set({ [lastRunField]: todayKey }, { merge: true });
}

async function runIfScheduled(taskKey, taskFn) {
  const config = await getScheduleConfig();
  const now = new Date();

  logger.log(`[${taskKey}] Checking if should run...`);

  if (!shouldRunForToday(config, taskKey, now)) {
    logger.log(`[${taskKey}] ⏭️  Skipping (not scheduled to run yet).`);
    return;
  }

  logger.log(`[${taskKey}] ✅ Running scheduled task...`);
  await taskFn();
  await markTaskExecuted(taskKey, config.timeZone || DEFAULT_TIME_ZONE, now);
  logger.log(`[${taskKey}] ✅ Task completed.`);
}

// Helper function to handle the "Clear and Copy" logic
// Using Batch is efficient, but remember the 500 document limit for large collections
async function resetCollection(sourceName, targetName) {
  const sourceRef = db.collection(sourceName);
  const targetRef = db.collection(targetName);

  logger.log(`🕛 Midnight ${targetName} update started...`);

  // Step 1: Delete all documents from target
  const currentSnapshot = await targetRef.get();
  const deleteBatch = db.batch();
  currentSnapshot.forEach((doc) => deleteBatch.delete(doc.ref));
  await deleteBatch.commit();
  logger.log(
    `🗑️ Deleted ${currentSnapshot.size} documents from ${targetName}.`,
  );

  // Step 2: Copy all documents from source to target
  const sourceSnapshot = await sourceRef.get();
  const copyBatch = db.batch();
  sourceSnapshot.forEach((doc) => {
    copyBatch.set(targetRef.doc(doc.id), doc.data());
  });
  await copyBatch.commit();
  logger.log(`✅ Copied ${sourceSnapshot.size} documents to ${targetName}.`);
}

exports.updateCategoriesAtMidnight = onSchedule(
  {
    schedule: POLL_SCHEDULE,
    timeZone: DEFAULT_TIME_ZONE,
  },
  async () => {
    try {
      await runIfScheduled("categories", async () => {
        await resetCollection("categories", "user-categories");
      });
    } catch (error) {
      logger.error("❌ Error during categories update:", error);
    }
  },
);

exports.updateQuestionsAtMidnight = onSchedule(
  {
    schedule: POLL_SCHEDULE,
    timeZone: DEFAULT_TIME_ZONE,
  },
  async () => {
    try {
      await runIfScheduled("questions", async () => {
        await resetCollection("questions", "user-questions");
      });
    } catch (error) {
      logger.error("❌ Error during questions update:", error);
    }
  },
);

exports.updateUserEarnings = onSchedule(
  {
    schedule: POLL_SCHEDULE,
    timeZone: DEFAULT_TIME_ZONE,
  },
  async () => {
    try {
      await runIfScheduled("earnings", async () => {
        const userDailyLogRef = db.collection("user-daily-logs");
        const userEarningsRef = db.collection("user-earnings");
        const userWalletRef = db.collection("user-wallet");

        const allUsersDailyLogs = await userDailyLogRef
          .where("paymentRecorded", "==", false)
          .get();

        const processingPromises = allUsersDailyLogs.docs.map(async (doc) => {
          const docData = doc.data();
          const answeredCategories = Object.keys(docData.logs || {});

          const shiftData = docData.shift;
          const now = Date.now();
          const endTimestamp = shiftData
            ? shiftData.startTimestamp +
              millisecondsInAnHour * shiftData.duration
            : 0;

          if (now > endTimestamp) {
            let earnedAmount = 0;
            let answeredAll = true;

            if (docData.totalCategories === answeredCategories.length) {
              for (const categoryId of answeredCategories) {
                const categoryLog = docData.logs[categoryId];
                if (categoryLog.total === categoryLog.answered) {
                  earnedAmount += categoryLog.amount;
                } else {
                  answeredAll = false;
                  break;
                }
              }
            } else {
              answeredAll = false;
            }

            if (answeredAll && earnedAmount > 0) {
              await userEarningsRef.add({
                userId: docData.userId,
                amount: earnedAmount,
                logRef: doc.id,
                date: docData.timestamp,
              });

              const walletSnapshot = await userWalletRef
                .where("userId", "==", docData.userId)
                .limit(1)
                .get();

              if (!walletSnapshot.empty) {
                await walletSnapshot.docs[0].ref.update({
                  amount: FieldValue.increment(earnedAmount),
                });
              } else {
                await userWalletRef.add({
                  userId: docData.userId,
                  amount: earnedAmount,
                });
              }
            }

            return doc.ref.update({
              paymentRecorded: true,
              paymentAmount: earnedAmount,
            });
          }
        });

        await Promise.all(processingPromises);
        logger.log("🎉 User earnings processing completed.");
      });
    } catch (error) {
      logger.error("❌ Error in updateUserEarnings:", error);
    }
  },
);

exports.processDailyShifts = onSchedule(
  {
    schedule: POLL_SCHEDULE,
    timeZone: DEFAULT_TIME_ZONE,
  },
  async () => {
    try {
      await runIfScheduled("shifts", async () => {
        const dayBeforeYesterday = new Date();
        dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);

        const dateKey = dayBeforeYesterday.toISOString().split("T")[0];

        const days = [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ];
        const dayName = days[dayBeforeYesterday.getDay()];

        const employeesRef = db.collection("user-schedule");
        const pastShiftsRef = db.collection("user-past-schedule");

        const snapshot = await employeesRef.get();
        if (snapshot.empty) {
          logger.log("No employees found.");
          return;
        }

        const tasks = [];

        snapshot.forEach((doc) => {
          const data = doc.data();
          const employeeId = data.employeeId || doc.id;
          let shiftToCopy = null;
          const isUpdatedShift = !!(
            data.updatedShifts && data.updatedShifts[dateKey]
          );

          if (isUpdatedShift) {
            shiftToCopy = data.updatedShifts[dateKey];
            logger.log(`Using updated shift for ${employeeId} on ${dateKey}`);
          } else if (data.defaultShifts && data.defaultShifts[dayName]) {
            shiftToCopy = data.defaultShifts[dayName];
            logger.log(`Using default shift for ${employeeId} on ${dayName}`);
          }

          if (shiftToCopy) {
            const shiftRecord = {
              employeeId: employeeId,
              date: dateKey,
              month: dayBeforeYesterday.getMonth() + 1,
              year: dayBeforeYesterday.getFullYear(),
              shiftDetails: shiftToCopy,
              processedAt: new Date(),
              source: data.updatedShifts?.[dateKey] ? "updated" : "default",
            };

            tasks.push(pastShiftsRef.add(shiftRecord));
            if (isUpdatedShift) {
              const docRef = employeesRef.doc(doc.id);
              tasks.push(
                docRef.update({
                  [`updatedShifts.${dateKey}`]: FieldValue.delete(),
                }),
              );
            }
          }
        });

        await Promise.all(tasks);
        logger.log(`Successfully processed ${tasks.length} shifts.`);
      });
    } catch (error) {
      logger.error("Error processing daily shifts:", error);
    }
  },
);
