import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import "./App.css";
import SideBar from "./components/SideBar";
import Body from "./components/Body";
import Dashboard from "./components/Dashboard/Dashboard";
import Schedule from "./components/Schedule/Schedule";
import Scheduler from "./components/Scheduler";
import Categories from "./components/Categories/Categories";
import Login from "./components/Login";
import Register from "./components//Register";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { clearUser, listenToAuthChanges } from "./store/authSlice";
import { app } from "../firebase-config";
import ForgotPassword from "./components/ForgotPassword";
import Profile from "./components/Profile";
import UserLogsSummary from "./components/UserLogs/UserLogsSummary";
import UserLogDetail from "./components/UserLogs/UserLogDetail";
import Trainings from "./components/Trainings/Trainings";
import ShiftLabels from "./components/ShiftLabels/ShiftLabels";
import Tasks from "./components/Tasks/Tasks";
import Employees from "./components/Employees/Employees";
import EmployeeDetail from "./components/Employees/EmployeeDetail";
import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsOfService from "./components/TermsOfService";
import DeleteAccount from "./components/DeleteAccount";
import AddToHomeScreen from "./components/AddToHomeScreen";
import { AddToHomeScreenProvider } from "./context/AddToHomeScreenContext";
// Employee components
import EmployeeDashboard from "./components/Employee/EmployeeDashboard";
import EmployeeLogs from "./components/Employee/EmployeeLogs";
import EmployeeWallet from "./components/Employee/EmployeeWallet";
import EmployeeSchedule from "./components/Employee/EmployeeSchedule";
import EmployeeFillLogs from "./components/Employee/EmployeeFillLogs";
import EmployeeTrainings from "./components/Employee/EmployeeTrainings";

function App() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(listenToAuthChanges());
  }, []);

  useEffect(() => {
    const auth = getAuth(app);

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        dispatch(clearUser());
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 h-screen text-muted-dark">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  return (
    <AddToHomeScreenProvider>
      <BrowserRouter basename="/">
        <Routes>
          {/* PUBLIC ROUTES: Redirect to / if already logged in */}
          <Route
            path="/login"
            element={!user ? <Login /> : <Navigate to="/" replace />}
          />
          <Route
            path="/register"
            element={!user ? <Register /> : <Navigate to="/" replace />}
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          {/* <Route path="/delete-account" element={<DeleteAccount />} /> */}
          {/* PROTECTED ROUTES: Redirect to /login if not authenticated */}
          <Route
            path="/"
            element={user ? <Body /> : <Navigate to="/login" replace />}
          >
            {/* Admin Routes */}
            {user?.role === "admin" && (
              <>
                <Route index element={<Dashboard />} />
                <Route path="schedule" element={<Schedule />} />
                <Route path="scheduler" element={<Scheduler />} />
                <Route path="categories" element={<Categories />} />
                <Route path="logs" element={<UserLogsSummary />} />
                <Route path="logs/:logId" element={<UserLogDetail />} />
                <Route path="trainings" element={<Trainings />} />
                <Route path="shift-labels" element={<ShiftLabels />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="employees" element={<Employees />} />
                <Route
                  path="employees/:employeeId"
                  element={<EmployeeDetail />}
                />
              </>
            )}

            {/* Employee Routes */}
            {user?.role === "user" && (
              <>
                <Route index element={<EmployeeDashboard />} />
                <Route path="logs" element={<EmployeeLogs />} />
                <Route path="wallet" element={<EmployeeWallet />} />
                <Route path="schedule" element={<EmployeeSchedule />} />
                <Route path="fill-logs" element={<EmployeeFillLogs />} />
                <Route path="trainings" element={<EmployeeTrainings />} />
              </>
            )}

            {/* Common Routes */}
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
        <AddToHomeScreen />
      </BrowserRouter>
    </AddToHomeScreenProvider>
  );
}

export default App;
