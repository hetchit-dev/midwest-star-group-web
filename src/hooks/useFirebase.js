import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../../firebase-config';

const useFirebase = () => {
  const collections = {
    categories: {
      ref: collection(db, 'categories'),
      name: 'categories',
    },
    questions: {
      ref: collection(db, 'questions'),
      name: 'questions',
    },
    userCategories: {
      ref: collection(db, 'user-categories'),
      name: 'categories',
    },
    userQuestions: {
      ref: collection(db, 'user-questions'),
      name: 'questions',
    },
    users: {
      ref: collection(db, 'users'),
      name: 'users',
    },
    userLogs: {
      ref: collection(db, 'user-logs'),
      name: 'user-logs',
    },
    userDailyLogs: {
      ref: collection(db, 'user-daily-logs'),
      name: 'user-daily-logs',
    },
    userWallet: {
      ref: collection(db, 'user-wallet'),
      name: 'user-wallet',
    },
    userEarnings: {
      ref: collection(db, 'user-earnings'),
      name: 'user-earnings',
    },
    mediaStorage: {
      ref: collection(db, 'media-storage'),
      name: 'media-storage',
    },
    trainings: {
      ref: collection(db, 'trainings'),
      name: 'trainings',
    },
    userTrainings: {
      ref: collection(db, 'user-trainings'),
      name: 'user-trainings',
    },
    notifications: {
      ref: collection(db, 'notifications'),
      name: 'notifications',
    },
    userSchedule: {
      ref: collection(db, 'user-schedule'),
      name: 'user-schedule',
    },
    userPastSchedule: {
      ref: collection(db, 'user-past-schedule'),
      name: 'user-past-schedule',
    },
  };

  const queries = {
    lessThan: '<',
    lessThanEqualto: '<=',
    equalTo: '==',
    notEqualTo: '!=',
    greaterThan: '<',
    greaterThanEqualto: '<=',
    arrayContains: 'array-contains',
    in: 'in',
    notIn: 'not-in',
    arrayContainsAny: 'array-contains-any',
  };

  const getSubCollection = (collectionName, id, subCollectionName) => {
    return {
      ref: collection(db, collectionName, id, subCollectionName),
      name: `${collectionName}/${id}/${subCollectionName}`,
    };
  };
  const buildWhere = (field, condition, match) => {
    return where(field, condition, match);
  };

  const queryDataInCollection = async (collection, ...where) => {
    try {
      const q = await query(collection.ref, ...where);

      const data = await getDocs(q);
      return data.docs.map((doc) => {
        return { ...doc.data(), id: doc.id };
      });
    } catch (err) {
      console.log('Error: queryDataInCollection', collection, err);
      return [];
    }
  };

  // const queryDataInNestedCollection = async (userId, ...where) => {
  //   try {
  //     const logsRef = collection(db, "user-daily-logs", userId, "logs");

  //     const q = query(logsRef, ...where, orderBy("timestamp"));

  //     const snapshot = await getDocs(q);
  //     // const snapshot = await getDocs(logsRef);
  //     console.log("Nested Query:", snapshot.size);
  //     return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  //   } catch (err) {
  //     console.log("Error: queryDataInCollection", collection, err);
  //     return [];
  //   }
  // };

  const queryDataInCollectionById = async (collection, id) => {
    try {
      const docRef = doc(db, collection.name, id);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists) {
        return { ...snapshot.data(), id: snapshot.id };
      } else {
        return null;
      }
    } catch (err) {
      console.log('Error: queryDataInCollectionById', collection, err);
      return null;
    }
  };

  const getAllDataFromCollection = async (collection) => {
    try {
      const data = await getDocs(collection.ref);
      return data.docs.map((doc) => {
        return { ...doc.data(), id: doc.id };
      });
    } catch (err) {
      console.log('Error: getAllDataFromCollection', collection, err);
      return [];
    }
  };

  const addDataInCollection = async (collection, data) => {
    try {
      const doc = await addDoc(collection.ref, data);
      return doc.id;
    } catch (err) {
      console.log('Error: addDataInCollection', collection, err);
      return false;
    }
  };

  const updateDataInCollection = async (collection, id, data) => {
    try {
      const docToUpdate = doc(db, collection.name, id);
      delete data.id;
      await updateDoc(docToUpdate, data);
      return true;
    } catch (err) {
      console.log('Error: updateDataInCollection', collection, err);
      return false;
    }
  };

  const deleteDataFromCollection = async (collection, id) => {
    try {
      const docToUpdate = doc(db, collection.name, id);
      await deleteDoc(docToUpdate);
      return true;
    } catch (err) {
      console.log('Error: deleteDataFromCollection', collection, err);
      return false;
    }
  };

  const deleteDataFromCollectionWhere = async (collection, where) => {
    try {
      const data = await queryDataInCollection(collection, where);
      data.forEach(async (eachData) => {
        await deleteDataFromCollection(collection, eachData.id);
      });
      return true;
    } catch (err) {
      console.log('Error: deleteDataFromCollection', collection, err);
      return false;
    }
  };

  return {
    collections,
    queries,
    buildWhere,
    getSubCollection,
    queryDataInCollection,
    queryDataInCollectionById,
    getAllDataFromCollection,
    addDataInCollection,
    updateDataInCollection,
    deleteDataFromCollection,
    deleteDataFromCollectionWhere,
  };
};

export default useFirebase;
