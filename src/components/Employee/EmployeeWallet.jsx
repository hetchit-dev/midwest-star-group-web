import { useState, useEffect, useMemo } from "react";
import {
  DollarSign,
  TrendingUp,
  Download,
  Loader2,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "../../ui/Card";
import PageHeader from "../../ui/PageHeader";
import { useSelector } from "react-redux";
import {
  collection,
  getDocs,
  query,
  where,
  getFirestore,
} from "firebase/firestore";
import { app } from "../../../firebase-config";

const db = getFirestore(app);

const toDate = (value) => {
  if (!value) return null;
  if (value.toDate) return value.toDate();
  return new Date(value);
};

const EmployeeWallet = () => {
  const user = useSelector((state) => state.auth.user);
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWalletData = async () => {
      if (!user?.uid) return;

      try {
        setLoading(true);

        const walletQuery = query(
          collection(db, "user-wallet"),
          where("userId", "==", user.uid),
        );
        const walletSnapshot = await getDocs(walletQuery);
        const walletDoc = walletSnapshot.docs[0]?.data();
        setWalletBalance(walletDoc?.amount ?? 0);

        const txnsByUserIdQuery = query(
          collection(db, "user-earnings"),
          where("userId", "==", user.uid),
        );
        const txnsByUidQuery = query(
          collection(db, "user-earnings"),
          where("uid", "==", user.uid),
        );

        const [txnsByUserIdSnapshot, txnsByUidSnapshot] = await Promise.all([
          getDocs(txnsByUserIdQuery),
          getDocs(txnsByUidQuery),
        ]);

        const allTxns = [
          ...txnsByUserIdSnapshot.docs,
          ...txnsByUidSnapshot.docs,
        ].map((doc) => ({ id: doc.id, ...doc.data() }));

        const txnMap = new Map();
        allTxns.forEach((txn) => txnMap.set(txn.id, txn));

        const transactionsData = Array.from(txnMap.values()).sort(
          (a, b) => toDate(b.date) - toDate(a.date),
        );

        setTransactions(transactionsData);
      } catch (error) {
        console.error("Error fetching wallet data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWalletData();
  }, [user?.uid]);

  const monthOptions = useMemo(() => {
    const monthMap = new Map();
    transactions.forEach((txn) => {
      const date = toDate(txn.date);
      if (!date) return;
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!monthMap.has(key)) {
        monthMap.set(
          key,
          `${date.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}`,
        );
      }
    });
    return [
      { value: "all", label: "All months" },
      ...Array.from(monthMap.entries()).map(([value, label]) => ({
        value,
        label,
      })),
    ];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (selectedMonth === "all") return transactions;
    return transactions.filter((txn) => {
      const date = toDate(txn.date);
      if (!date) return false;
      return `${date.getFullYear()}-${date.getMonth()}` === selectedMonth;
    });
  }, [transactions, selectedMonth]);

  const totalEarnings = filteredTransactions.reduce(
    (sum, txn) => sum + (txn.amount > 0 ? txn.amount : 0),
    0,
  );

  const formatDate = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader
          title="Wallet"
          subtitle="View your balance and payout history"
        />
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading wallet...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <PageHeader
        title="Wallet"
        subtitle="View your current balance and transaction history"
      />

      {/* Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <Card className="border-primary-200 bg-primary-50">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-primary-700/75">
                  Current Wallet Balance
                </p>
                <p className="text-4xl font-bold text-primary-700 mt-2">
                  ${walletBalance.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-primary-100">
                <DollarSign className="w-6 h-6 text-primary-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-green-700/75">
                  Total Earnings
                </p>
                <p className="text-4xl font-bold text-green-700 mt-2">
                  ${totalEarnings.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-green-100">
                <TrendingUp className="w-6 h-6 text-green-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary-600" />
              <h3 className="text-base font-semibold">Transaction History</h3>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm text-muted-dark">Filter by month</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {monthOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center">
              <Download className="w-12 h-12 text-muted opacity-30 mx-auto mb-4" />
              <p className="text-muted-dark font-medium">
                No transactions found
              </p>
              <p className="text-sm text-muted-dark/60 mt-2">
                Change the month filter to view transactions from another
                period.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((txn) => {
                const txnDate = toDate(txn.date);
                const isEarned = txn.amount >= 0;

                return (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted-light transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-primary-100">
                        <DollarSign className="w-5 h-5 text-primary-700" />
                      </div>
                      <div>
                        <p className="font-medium text-primary-700">
                          {txn.description || (isEarned ? "Earned" : "Paid")}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-muted-dark">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(txnDate)}
                          </span>
                          {txn.period && (
                            <span className="text-xs bg-muted-light px-2 py-1 rounded">
                              {txn.period}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold text-lg ${isEarned ? "text-green-600" : "text-red-600"}`}
                      >
                        {isEarned ? "+" : "-"}$
                        {Math.abs(txn.amount || 0).toFixed(2)}
                      </p>
                      {txn.status && (
                        <p className="text-xs text-muted-dark mt-1 capitalize">
                          {txn.status}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeWallet;
