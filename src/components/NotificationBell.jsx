import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { app } from '../../firebase-config';
import { useNavigate } from 'react-router';

const db = getFirestore(app);

const formatMonth = (timestamp) => {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short' });
};

const formatDay = (timestamp) => {
  if (!timestamp) return '';
  return new Date(timestamp).getDate();
};

const formatTime = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

const NotificationBell = ({ mobile = false }) => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(
      collection(db, 'notifications'),
      orderBy('timestamp', 'desc'),
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifications.filter((n) => !n.read).length;

  const handleNotificationClick = async (n) => {
    setOpen(false);

    // Mark as read in Firestore if not already read
    if (!n.read) {
      try {
        await updateDoc(doc(db, 'notifications', n.id), { read: true });
      } catch {
        // non-critical — proceed regardless
      }
    }

    // Navigate to the daily log detail page
    if (n.dailyLogId) {
      navigate(`/logs/${n.dailyLogId}`);
    } else {
      navigate('/logs');
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className={`relative p-2 rounded-lg transition-colors ${mobile ? 'hover:bg-white/10' : 'hover:bg-primary-50'}`}
        aria-label="Notifications"
      >
        <Bell className={`w-5 h-5 ${mobile ? 'text-white' : 'text-primary-700'}`} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-border z-[60] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-primary-50">
            <h3 className="text-sm font-semibold text-primary-700">
              Notifications
            </h3>
            {notifications.length > 0 && (
              <span className="text-xs text-muted-dark">
                {unread > 0 ? `${unread} unread` : 'All read'}
              </span>
            )}
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-border">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4">
                <Bell className="w-8 h-8 text-muted-dark mb-2 opacity-40" />
                <p className="text-sm text-muted-dark text-center">
                  No notifications yet
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-left flex items-stretch gap-0 hover:bg-primary-50 transition-colors group border-b border-border last:border-0 ${
                    n.read ? 'bg-slate-50' : 'bg-white'
                  }`}
                >
                  {/* Date badge (left) */}
                  <div className="flex flex-col items-center justify-center px-3 py-3 bg-teal-50 shrink-0 min-w-[52px]">
                    <span className="text-xs font-medium text-primary-700 leading-none">
                      {formatMonth(n.timestamp)}
                    </span>
                    <span className="text-lg font-bold text-primary-700 leading-tight">
                      {formatDay(n.timestamp)}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 px-3 py-3">
                    <p className={`text-sm font-semibold leading-snug ${n.read ? 'text-muted-dark' : 'text-primary-700 group-hover:text-primary-500'}`}>
                      {n.title}
                    </p>
                    <p className="text-xs text-muted-dark mt-0.5 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-muted-dark mt-1 opacity-70">
                      {formatTime(n.timestamp)}
                    </p>
                  </div>

                  {/* Unread dot + chevron (right) */}
                  <div className="flex flex-col items-center justify-center pr-3 gap-1.5 shrink-0">
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-primary-500" />
                    )}
                    <ChevronRight className="w-4 h-4 text-muted-dark opacity-40 group-hover:opacity-80 transition-opacity" />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
