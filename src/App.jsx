import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import "./App.css";
import SideBar from "./components/SideBar";
import Body from "./components/Body";
import Dashboard from "./components/Dashboard/Dashboard";
import Schedule from "./components/Schedule/Schedule";
import Categories from "./components/Categories/Categories";
import Login from "./components/Login";
import Register from "./components//Register";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { clearUser, listenToAuthChanges } from "./store/authSlice";
import { app } from "../firebase-config";
import ForgotPassword from "./components/ForgotPassword";
import Profile from "./components/Profile";
import UserLogsSummary from "./components/UserLogs/UserLogsSummary";
import UserLogDetail from "./components/UserLogs/UserLogDetail";
import Trainings from "./components/Trainings/Trainings";
import Employees from "./components/Employees/Employees";
import EmployeeDetail from "./components/Employees/EmployeeDetail";
import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsOfService from "./components/TermsOfService";
import DeleteAccount from "./components/DeleteAccount";
import AddToHomeScreen from "./components/AddToHomeScreen";
import { AddToHomeScreenProvider } from "./context/AddToHomeScreenContext";

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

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
          <Route path="/delete-account" element={<DeleteAccount />} />
          {/* PROTECTED ROUTES: Redirect to /login if not authenticated */}
          <Route
            path="/"
            element={user ? <Body /> : <Navigate to="/login" replace />}
          >
            <Route index element={<Dashboard />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="categories" element={<Categories />} />
            <Route path="profile" element={<Profile />} />
            <Route path="logs" element={<UserLogsSummary />} />
            <Route path="logs/:logId" element={<UserLogDetail />} />
            <Route path="trainings" element={<Trainings />} />
            <Route path="employees" element={<Employees />} />
            <Route path="employees/:employeeId" element={<EmployeeDetail />} />
          </Route>
        </Routes>
        <AddToHomeScreen />
      </BrowserRouter>
    </AddToHomeScreenProvider>
  );
}

export default App;
