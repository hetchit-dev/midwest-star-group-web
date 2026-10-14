import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Mail,
  DollarSign,
  Plus,
  Trash2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { colors } from '../../constants/colors';
import useFirebase from '../../hooks/useFirebase';
import { useSelector } from 'react-redux';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/Tabs';
import { Button } from '../../ui/Button';
import TourLauncher from '../Tour/TourLauncher';
import {
  ASSIGN_TRAINING_STEPS,
  DELETE_EMPLOYEE_STEPS,
} from '../Tour/steps/employeeSteps';

const toDate = (val) => {
  if (!val) return new Date();
  if (typeof val.toDate === 'function') return val.toDate();
  return new Date(val);
};

const Toast = ({ toast }) => {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border"
      style={{
        backgroundColor: isError ? colors.errorBackground : colors.successBackground,
        borderColor: isError ? colors.errorLight : colors.success,
        color: isError ? colors.error : colors.success,
        minWidth: '260px',
        maxWidth: '360px',
      }}
    >
      {isError
        ? <XCircle className="w-5 h-5 shrink-0" />
        : <CheckCircle2 className="w-5 h-5 shrink-0" />
      }
      <span className="text-sm font-medium">{toast.message}</span>
    </div>
  );
};

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none"
    style={{
      backgroundColor: checked ? colors.primary : colors.slateGrayLight,
    }}
  >
    <span
      className="inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform"
      style={{
        transform: checked ? 'translateX(1.25rem)' : 'translateX(0.125rem)',
      }}
    />
  </button>
);

const EmployeeDetail = () => {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.user);

  const {
    collections,
    queries,
    buildWhere,
    queryDataInCollection,
    queryDataInCollectionById,
    addDataInCollection,
    updateDataInCollection,
    getAllDataFromCollection,
  } = useFirebase();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isActive, setIsActive] = useState(false);
  const [employeeUid, setEmployeeUid] = useState(null);

  // Wallet / balance
  const [balance, setBalance] = useState(0);
  const [walletDocId, setWalletDocId] = useState(null);
  const [payoutAmount, setPayoutAmount] = useState('');

  // Transactions (user-earnings)
  const [transactions, setTransactions] = useState([]);

  // Trainings
  // user-trainings: one doc per user, { userId, trainings: string[] }
  const [allTrainings, setAllTrainings] = useState([]); // from `trainings` collection
  const [assignedNames, setAssignedNames] = useState([]); // string[] from user-trainings.trainings
  const [trainingDocId, setTrainingDocId] = useState(null); // the user-trainings doc ID
  const [selectedTraining, setSelectedTraining] = useState('');
  const [trainingDropdownOpen, setTrainingDropdownOpen] = useState(false);
  const [trainingToDelete, setTrainingToDelete] = useState(null);

  const [toast, setToast] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmPayout, setConfirmPayout] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const emp = await queryDataInCollectionById(
        collections.users,
        employeeId,
      );
      if (!emp) {
        setLoading(false);
        return;
      }

      setEmployee(emp);
      setIsActive(emp.isVerified === true);
      setIsDeleted(emp.deleted === true);

      // Firebase Auth UID stored as `uid` field — used to query sub-collections
      const uid = emp.uid || emp.id;
      setEmployeeUid(uid);

      // Run all sub-collection queries in parallel.
      // user-earnings: query by both `userId` and `uid` since the mobile app
      // may have written transactions using either field name.
      const [
        walletDocs,
        txnsByUserId,
        txnsByUid,
        trainingCatalog,
        userTrainingDocs,
      ] = await Promise.all([
        queryDataInCollection(
          collections.userWallet,
          buildWhere('userId', queries.equalTo, uid),
        ),
        queryDataInCollection(
          collections.userEarnings,
          buildWhere('userId', queries.equalTo, uid),
        ),
        queryDataInCollection(
          collections.userEarnings,
          buildWhere('uid', queries.equalTo, uid),
        ),
        getAllDataFromCollection(collections.trainings),
        queryDataInCollection(
          collections.userTrainings,
          buildWhere('userId', queries.equalTo, uid),
        ),
      ]);

      // Wallet — field is `amount`, not `balance`
      if (walletDocs && walletDocs.length > 0) {
        setBalance(walletDocs[0].amount ?? 0);
        setWalletDocId(walletDocs[0].id);
      }

      // Merge transactions from both queries, deduplicate by doc ID, sort newest first
      const txnMap = new Map();
      [...(txnsByUserId || []), ...(txnsByUid || [])].forEach((t) =>
        txnMap.set(t.id, t),
      );
      setTransactions(
        Array.from(txnMap.values()).sort(
          (a, b) => toDate(b.date) - toDate(a.date),
        ),
      );

      // Training catalog
      setAllTrainings(trainingCatalog || []);

      // Assigned trainings — trainings field is an array of name strings
      if (userTrainingDocs && userTrainingDocs.length > 0) {
        const doc = userTrainingDocs[0];
        setAssignedNames(Array.isArray(doc.trainings) ? doc.trainings : []);
        setTrainingDocId(doc.id);
      }

      setLoading(false);
    };
    load();
  }, [employeeId]);

  // Available trainings = catalog titles not already assigned
  const availableTrainings = allTrainings.filter(
    (t) => !assignedNames.includes(t.title),
  );

  const handleToggleActive = async (checked) => {
    setIsActive(checked);
    await updateDataInCollection(collections.users, employeeId, {
      isVerified: checked,
    });
    showToast(
      checked
        ? `${employee.firstname} has been activated`
        : `${employee.firstname} has been deactivated`,
    );
  };

  /**
   * Soft delete: flags the user document and leaves everything else alone.
   * Logs, wallet, earnings and schedules stay in place; the employee simply
   * stops appearing in the Employees and Schedule listings.
   */
  const handleConfirmDelete = async () => {
    setActionLoading(true);

    const success = await updateDataInCollection(collections.users, employeeId, {
      deleted: true,
      deletedAt: new Date().toISOString(),
    });

    setActionLoading(false);
    setConfirmDelete(false);

    if (!success) {
      showToast('Failed to delete employee', 'error');
      return;
    }

    setIsDeleted(true);
    showToast(`${employee.firstname} ${employee.lastname} has been deleted`);
    navigate('/employees');
  };

  const handlePayout = () => {
    const amount = parseFloat(payoutAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid payout amount', 'error');
      return;
    }
    if (amount > balance) {
      showToast('Payout amount cannot exceed current balance', 'error');
      return;
    }
    setConfirmPayout(true);
  };

  const handleConfirmPayout = async () => {
    setConfirmPayout(false);
    const amount = parseFloat(payoutAmount);
    setActionLoading(true);
    const newAmount = parseFloat((balance - amount).toFixed(2));

    // Record the payout as a transaction in user-earnings
    const adminName =
      `${authUser?.firstName || ''} ${authUser?.lastName || ''}`.trim();
    const txnData = {
      userId: employeeUid,
      description: `Payout by admin (${adminName})`,
      amount: -amount,
      date: new Date(),
    };
    const txnId = await addDataInCollection(collections.userEarnings, txnData);

    if (txnId) {
      // Update the `amount` field in user-wallet
      if (walletDocId) {
        await updateDataInCollection(collections.userWallet, walletDocId, {
          amount: newAmount,
        });
      }
      setBalance(newAmount);
      setTransactions((prev) => [{ ...txnData, id: txnId }, ...prev]);
      showToast(`Payout of $${amount.toFixed(2)} processed successfully`);
    } else {
      showToast('Failed to process payout', 'error');
    }

    setPayoutAmount('');
    setActionLoading(false);
  };

  const handleAddTraining = async () => {
    if (!selectedTraining) {
      showToast('Please select a training to assign', 'error');
      return;
    }

    setActionLoading(true);
    const newNames = [...assignedNames, selectedTraining];

    if (trainingDocId) {
      // Update existing user-trainings doc — append to the trainings array
      const success = await updateDataInCollection(
        collections.userTrainings,
        trainingDocId,
        { trainings: newNames },
      );
      if (success) {
        setAssignedNames(newNames);
        showToast(`${selectedTraining} assigned successfully`);
      } else {
        showToast('Failed to assign training', 'error');
      }
    } else {
      // First training ever for this employee — create the doc
      const id = await addDataInCollection(collections.userTrainings, {
        userId: employeeUid,
        trainings: newNames,
      });
      if (id) {
        setAssignedNames(newNames);
        setTrainingDocId(id);
        showToast(`${selectedTraining} assigned successfully`);
      } else {
        showToast('Failed to assign training', 'error');
      }
    }

    setSelectedTraining('');
    setActionLoading(false);
  };

  const handleDeleteTraining = async (name) => {
    if (!trainingDocId) return;
    setActionLoading(true);
    const newNames = assignedNames.filter((n) => n !== name);
    const success = await updateDataInCollection(
      collections.userTrainings,
      trainingDocId,
      { trainings: newNames },
    );
    if (success) {
      setAssignedNames(newNames);
      showToast(`${name} removed successfully`);
    } else {
      showToast('Failed to remove training', 'error');
    }
    setActionLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20">
        <div
          className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: colors.secondary }}
        />
        <span className="text-sm" style={{ color: colors.slateGrayMedium }}>
          Loading employee details...
        </span>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <h2
            className="text-xl font-semibold mb-4"
            style={{ color: colors.primary }}
          >
            Employee not found
          </h2>
          <button
            onClick={() => navigate('/employees')}
            className="px-4 py-2 rounded-lg text-white font-medium"
            style={{ backgroundColor: colors.primary }}
          >
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 w-full">
      <Toast toast={toast} />

      {/* Payout confirmation modal */}
      {confirmPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div
            className="w-full max-w-sm mx-4 p-6 rounded-xl shadow-xl"
            style={{ backgroundColor: colors.white }}
          >
            <h2
              className="text-lg font-semibold mb-2"
              style={{ color: colors.primary }}
            >
              Confirm Payout
            </h2>
            <p className="text-sm mb-6" style={{ color: colors.slateGrayDark }}>
              Are you sure you want to pay out{' '}
              <span className="font-semibold">
                ${parseFloat(payoutAmount).toFixed(2)}
              </span>{' '}
              to{' '}
              <span className="font-semibold">
                {employee.firstname} {employee.lastname}
              </span>
              ?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmPayout(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium border transition-opacity hover:opacity-70"
                style={{
                  borderColor: colors.slateGrayLight,
                  color: colors.slateGrayDark,
                }}
              >
                Cancel
              </button>
              <Button
                onClick={handleConfirmPayout}
                style={{ backgroundColor: colors.primary, color: colors.white }}
              >
                Confirm
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete employee confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            className="w-full max-w-md p-6 rounded-xl shadow-xl"
            style={{ backgroundColor: colors.white }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                style={{ backgroundColor: colors.errorBackground }}
              >
                <AlertTriangle
                  className="w-5 h-5"
                  style={{ color: colors.error }}
                />
              </div>
              <h2
                className="text-lg font-semibold"
                style={{ color: colors.primary }}
              >
                Delete Employee
              </h2>
            </div>

            <p className="text-sm mb-3" style={{ color: colors.slateGrayDark }}>
              Are you sure you want to delete{' '}
              <span className="font-semibold" style={{ color: colors.primary }}>
                {employee.firstname} {employee.lastname}
              </span>
              ?
            </p>

            {/* Delete notice — spells out exactly what this does */}
            <div
              data-tour="employee-delete-notice"
              className="rounded-lg border p-3 mb-6 space-y-1.5"
              style={{
                backgroundColor: colors.errorBackground,
                borderColor: colors.errorLight,
              }}
            >
              <p
                className="text-xs font-semibold"
                style={{ color: colors.error }}
              >
                What happens when you delete
              </p>
              <ul
                className="text-xs list-disc pl-4 space-y-1"
                style={{ color: colors.slateGrayDark }}
              >
                <li>
                  They stop appearing in the Employees and Schedule lists, and
                  can no longer be scheduled.
                </li>
                <li>
                  Nothing else is removed — their logs, wallet balance,
                  earnings, trainings and past schedules are all kept.
                </li>
                <li>
                  The record is only flagged as deleted, so it can be restored
                  later if needed.
                </li>
              </ul>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(false)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg text-sm font-medium border transition-opacity hover:opacity-70 disabled:opacity-50"
                style={{
                  borderColor: colors.slateGrayLight,
                  color: colors.slateGrayDark,
                }}
              >
                Cancel
              </button>
              <Button
                data-tour="employee-delete-confirm"
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                style={{ backgroundColor: colors.error, color: colors.white }}
              >
                {actionLoading ? 'Deleting...' : 'Delete Employee'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete training confirmation modal */}
      {trainingToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div
            className="w-full max-w-sm mx-4 p-6 rounded-xl shadow-xl"
            style={{ backgroundColor: colors.white }}
          >
            <h2
              className="text-lg font-semibold mb-2"
              style={{ color: colors.primary }}
            >
              Remove Training
            </h2>
            <p className="text-sm mb-6" style={{ color: colors.slateGrayDark }}>
              Are you sure you want to remove{' '}
              <span className="font-semibold">{trainingToDelete}</span> from{' '}
              <span className="font-semibold">
                {employee.firstname} {employee.lastname}
              </span>
              ?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setTrainingToDelete(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border transition-opacity hover:opacity-70"
                style={{
                  borderColor: colors.slateGrayLight,
                  color: colors.slateGrayDark,
                }}
              >
                Cancel
              </button>
              <Button
                onClick={() => {
                  handleDeleteTraining(trainingToDelete);
                  setTrainingToDelete(null);
                }}
                style={{ backgroundColor: colors.error, color: colors.white }}
              >
                Remove
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div
        className="p-5 rounded-xl mb-6"
        style={{ backgroundColor: colors.white }}
      >
        <TourLauncher
          className="mb-4"
          tours={[
            {
              id: 'assign-training',
              label: 'Help me assign a training',
              steps: ASSIGN_TRAINING_STEPS,
            },
            {
              id: 'delete-employee',
              label: 'Help me delete this employee',
              steps: DELETE_EMPLOYEE_STEPS,
            },
          ]}
        />

        <button
          onClick={() => navigate('/employees')}
          className="flex items-center gap-2 mb-4 transition-opacity hover:opacity-70"
          style={{ color: colors.primary }}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Employees</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1
              className="text-2xl font-semibold mb-2"
              style={{ color: colors.primary }}
            >
              {employee.firstname} {employee.lastname}
            </h1>
            <div className="flex items-center gap-2 mb-2">
              <Mail
                className="w-4 h-4"
                style={{ color: colors.slateGrayMedium }}
              />
              <span
                className="text-sm"
                style={{ color: colors.slateGrayMedium }}
              >
                {employee.email}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign
                className="w-4 h-4"
                style={{ color: colors.success }}
              />
              <span
                className="text-sm font-medium"
                style={{ color: colors.success }}
              >
                You are owed ${balance.toFixed(2)} overall
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-3">
            <div className="flex items-center gap-3">
              <span
                className="text-sm font-medium"
                style={{ color: colors.slateGrayDark }}
              >
                {isActive ? 'Active' : 'Not Activated'}
              </span>
              <Toggle checked={isActive} onChange={handleToggleActive} />
            </div>

            {isDeleted ? (
              <span
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border"
                style={{
                  backgroundColor: colors.errorBackground,
                  borderColor: colors.errorLight,
                  color: colors.error,
                }}
              >
                <AlertTriangle className="w-4 h-4" />
                This employee has been deleted
              </span>
            ) : (
              <button
                data-tour="employee-delete-button"
                onClick={() => setConfirmDelete(true)}
                disabled={actionLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-opacity hover:opacity-70 disabled:opacity-50"
                style={{ borderColor: colors.errorLight, color: colors.error }}
              >
                <Trash2 className="w-4 h-4" />
                Delete Employee
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="balance" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="balance">Current Balance</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger data-tour="employee-trainings-tab" value="trainings">
            Trainings
          </TabsTrigger>
        </TabsList>

        {/* Current Balance Tab */}
        <TabsContent value="balance">
          <div
            className="p-6 rounded-xl"
            style={{ backgroundColor: colors.white }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span
                className="font-medium"
                style={{ color: colors.slateGrayDark }}
              >
                {authUser?.firstName} {authUser?.lastName}
              </span>
              <span style={{ color: colors.slateGrayMedium }}>→</span>
              <span className="font-medium" style={{ color: colors.primary }}>
                {employee.firstname} {employee.lastname}
              </span>
            </div>

            <div
              className="p-6 rounded-lg mb-6"
              style={{ backgroundColor: colors.tealBackground }}
            >
              <p
                className="text-sm mb-1"
                style={{ color: colors.slateGrayDark }}
              >
                Total Balance
              </p>
              <p
                className="text-3xl font-bold"
                style={{ color: colors.primary }}
              >
                You are owed ${balance.toFixed(2)} overall
              </p>
            </div>

            <div>
              <span
                className="text-sm font-medium mb-2 block"
                style={{ color: colors.slateGrayDark }}
              >
                Payout Amount
              </span>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: colors.slateGrayMedium }}
                  >
                    $
                  </span>
                  <input
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full h-11 pl-8 pr-4 rounded-lg border outline-none transition-colors"
                    style={{
                      borderColor: colors.slateGrayLight,
                      backgroundColor: colors.white,
                      color: colors.black,
                    }}
                    onFocus={(e) =>
                      (e.target.style.borderColor = colors.primary)
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = colors.slateGrayLight)
                    }
                  />
                </div>
                <Button
                  onClick={handlePayout}
                  disabled={
                    actionLoading ||
                    !payoutAmount ||
                    parseFloat(payoutAmount) <= 0
                  }
                  className="h-11 shrink-0"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.white,
                  }}
                >
                  {actionLoading ? 'Processing...' : 'Payout'}
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions">
          <div
            className="p-6 rounded-xl"
            style={{ backgroundColor: colors.white }}
          >
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: colors.primary }}
            >
              Transaction History
            </h3>

            {transactions.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign
                  className="w-16 h-16 mx-auto mb-4"
                  style={{ color: colors.slateGrayLight }}
                />
                <p
                  className="text-sm"
                  style={{ color: colors.slateGrayMedium }}
                >
                  No transactions yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((txn) => {
                  const date = toDate(txn.date);
                  const month = date.toLocaleDateString('en-US', {
                    month: 'short',
                  });
                  const day = date.toLocaleDateString('en-US', {
                    day: '2-digit',
                  });
                  const isEarned = txn.amount >= 0;

                  return (
                    <div
                      key={txn.id}
                      className="flex items-center gap-4 p-4 rounded-lg"
                      style={{ backgroundColor: colors.greyBg }}
                    >
                      {/* Date box */}
                      <div
                        className="flex flex-col items-center justify-center w-12 h-12 rounded-lg flex-shrink-0"
                        style={{ backgroundColor: colors.tealBackground }}
                      >
                        <span
                          className="text-xs font-medium leading-none"
                          style={{ color: colors.primary }}
                        >
                          {month}
                        </span>
                        <span
                          className="text-sm font-bold leading-tight"
                          style={{ color: colors.primary }}
                        >
                          {day}
                        </span>
                      </div>

                      {/* Title + subtitle */}
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-semibold text-sm truncate"
                          style={{ color: colors.primary }}
                        >
                          {isEarned
                            ? 'Completed all categories'
                            : txn.description}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: colors.slateGrayMedium }}
                        >
                          {isEarned ? 'Amount Earned' : 'Amount Paid'}
                        </p>
                      </div>

                      {/* Amount */}
                      <div className="text-right flex-shrink-0">
                        <p
                          className="text-xs"
                          style={{ color: colors.slateGrayMedium }}
                        >
                          Amount
                        </p>
                        <p
                          className="font-semibold text-sm"
                          style={{
                            color: isEarned ? colors.primary : colors.error,
                          }}
                        >
                          {isEarned ? '+' : '-'}$
                          {Math.abs(txn.amount).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Trainings Tab */}
        <TabsContent value="trainings">
          <div
            className="p-6 rounded-xl"
            style={{ backgroundColor: colors.white }}
          >
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: colors.primary }}
            >
              Assigned Trainings
            </h3>

            {/* Add Training */}
            <div
              className="mb-6 p-4 rounded-lg"
              style={{ backgroundColor: colors.tealBackground }}
            >
              <span
                className="text-sm font-medium mb-2 block"
                style={{ color: colors.slateGrayDark }}
              >
                Add Training
              </span>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <button
                    data-tour="employee-training-select"
                    type="button"
                    onClick={() => setTrainingDropdownOpen((v) => !v)}
                    onBlur={() =>
                      setTimeout(() => setTrainingDropdownOpen(false), 150)
                    }
                    className="w-full flex items-center justify-between h-11 pl-3 pr-3 rounded-lg border-2 text-sm transition-colors outline-none"
                    style={{
                      borderColor: colors.lightPrimary,
                      backgroundColor: colors.white,
                      color: selectedTraining
                        ? colors.black
                        : colors.slateGrayMedium,
                    }}
                  >
                    <span>{selectedTraining || 'Select a training...'}</span>
                    <ChevronDown
                      className="w-4 h-4 transition-transform shrink-0"
                      style={{
                        color: colors.slateGrayMedium,
                        transform: trainingDropdownOpen
                          ? 'rotate(180deg)'
                          : 'rotate(0deg)',
                      }}
                    />
                  </button>

                  {trainingDropdownOpen && (
                    <div
                      className="absolute z-20 mt-1 w-full rounded-lg border-2 shadow-lg overflow-y-auto max-h-48"
                      style={{
                        borderColor: colors.lightPrimary,
                        backgroundColor: colors.white,
                      }}
                    >
                      {availableTrainings.length === 0 ? (
                        <div
                          className="px-3 py-2.5 text-sm"
                          style={{ color: colors.slateGrayMedium }}
                        >
                          All trainings assigned
                        </div>
                      ) : (
                        availableTrainings.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setSelectedTraining(t.title);
                              setTrainingDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2.5 text-sm transition-colors"
                            style={{
                              backgroundColor:
                                selectedTraining === t.title
                                  ? colors.tealBackground
                                  : 'transparent',
                              color:
                                selectedTraining === t.title
                                  ? colors.primary
                                  : colors.black,
                            }}
                            onMouseEnter={(e) => {
                              if (selectedTraining !== t.title)
                                e.currentTarget.style.backgroundColor =
                                  colors.tealBackground;
                            }}
                            onMouseLeave={(e) => {
                              if (selectedTraining !== t.title)
                                e.currentTarget.style.backgroundColor =
                                  'transparent';
                            }}
                          >
                            {t.title}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <Button
                  data-tour="employee-training-add-button"
                  onClick={handleAddTraining}
                  disabled={actionLoading || !selectedTraining}
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.white,
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>

            {/* Training List */}
            {assignedNames.length === 0 ? (
              <div className="text-center py-12">
                <div
                  className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: colors.tealBackground }}
                >
                  <Plus className="w-8 h-8" style={{ color: colors.primary }} />
                </div>
                <p
                  className="text-sm"
                  style={{ color: colors.slateGrayMedium }}
                >
                  No trainings assigned yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignedNames.map((name) => (
                  <div
                    key={name}
                    className="flex items-center justify-between p-4 rounded-lg"
                    style={{ backgroundColor: colors.greyBg }}
                  >
                    <p
                      className="font-medium"
                      style={{ color: colors.primary }}
                    >
                      {name}
                    </p>
                    <button
                      onClick={() => setTrainingToDelete(name)}
                      disabled={actionLoading}
                      className="p-2 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <Trash2
                        className="w-4 h-4"
                        style={{ color: colors.error }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeDetail;
