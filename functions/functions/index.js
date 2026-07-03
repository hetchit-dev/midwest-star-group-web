const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { logger } = require("firebase-functions");

// firebase deploy --only functions # Deploy functions
// firebase deploy --only functions:helloWorld # Deploy specific function

initializeApp();
const db = getFirestore();

const midnightTime = "20 17 * * *";
const timeZone = "America/Toronto";
const millisecondsInAnHour = 3600000;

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
    schedule: midnightTime,
    timeZone: timeZone,
  },
  async (event) => {
    try {
      await resetCollection("categories", "user-categories");
    } catch (error) {
      logger.error("❌ Error during categories update:", error);
    }
  },
);

exports.updateQuestionsAtMidnight = onSchedule(
  {
    schedule: midnightTime,
    timeZone: timeZone,
  },
  async (event) => {
    try {
      await resetCollection("questions", "user-questions");
    } catch (error) {
      logger.error("❌ Error during questions update:", error);
    }
  },
);

exports.updateUserEarnings = onSchedule(
  {
    schedule: midnightTime,
    timeZone: timeZone,
  },
  async (event) => {
    const userDailyLogRef = db.collection("user-daily-logs");
    const userEarningsRef = db.collection("user-earnings");
    const userWalletRef = db.collection("user-wallet");

    try {
      const allUsersDailyLogs = await userDailyLogRef
        .where("paymentRecorded", "==", false)
        .get();

      // Use Promise.all to ensure all async operations finish within the function lifecycle
      const processingPromises = allUsersDailyLogs.docs.map(async (doc) => {
        const docData = doc.data();
        const answeredCategories = Object.keys(docData.logs || {});

        const shiftData = docData.shift;
        const now = Date.now();
        const endTimestamp = shiftData
          ? shiftData?.startTimestamp +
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
            // Record earnings
            await userEarningsRef.add({
              userId: docData.userId,
              amount: earnedAmount,
              logRef: doc.id,
              date: docData.timestamp,
            });

            // Update Wallet using an atomic increment (safer than get-then-set)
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

          // Mark log as processed
          return doc.ref.update({
            paymentRecorded: true,
            paymentAmount: earnedAmount,
          });
        }
      });

      await Promise.all(processingPromises);
      logger.log("🎉 User earnings processing completed.");
    } catch (error) {
      logger.error("❌ Error in updateUserEarnings:", error);
    }
  },
);

exports.processDailyShifts = onSchedule(
  {
    schedule: midnightTime,
    timeZone: timeZone,
  },
  async (event) => {
    const dayBeforeYesterday = new Date();
    dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);

    // 1. Format YYYY-MM-DD for checking updatedShifts
    const dateKey = dayBeforeYesterday.toISOString().split("T")[0];

    // 2. Get Day Name (e.g., "Monday") for defaultShifts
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

    const employeesRef = db.collection("user-schedule"); // Assuming your source is here
    const pastShiftsRef = db.collection("user-past-schedule");

    try {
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

        // Logic: Check updatedShifts first, then fallback to default
        if (isUpdatedShift) {
          shiftToCopy = data.updatedShifts[dateKey];
          logger.log(`Using updated shift for ${employeeId} on ${dateKey}`);
        } else if (data.defaultShifts && data.defaultShifts[dayName]) {
          shiftToCopy = data.defaultShifts[dayName];
          logger.log(`Using default shift for ${employeeId} on ${dayName}`);
        }

        if (shiftToCopy) {
          // Create a record in the past-shifts table
          const shiftRecord = {
            employeeId: employeeId,
            date: dateKey,
            month: yesterday.getMonth() + 1,
            year: yesterday.getFullYear(),
            shiftDetails: shiftToCopy,
            processedAt: new Date(),
            source: data.updatedShifts?.[dateKey] ? "updated" : "default",
          };

          // Add to the execution queue
          tasks.push(pastShiftsRef.add(shiftRecord));
          // 2. ONLY IF it was an updatedShift, delete that specific key from user-schedule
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
    } catch (error) {
      logger.error("Error processing daily shifts:", error);
    }
  },
);
