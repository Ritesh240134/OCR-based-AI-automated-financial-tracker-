import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { Analytics } from './pages/Analytics';
import { ReceiptScanner } from './pages/ReceiptScanner';
import { ExpenseReview } from './pages/ExpenseReview';
import { Settings } from './pages/Settings';
import { Navigation } from './components/Navigation';
import { CommandPalette, useCommandPalette } from './components/CommandPalette';
import { NotificationBell, NotificationPanel, useNotifications } from './components/NotificationCenter';

function AppContent() {
  const cmdPalette = useCommandPalette();
  const notifications = useNotifications();

  return (
    <div className="min-h-screen bg-bg flex selection:bg-accent/20">
      {/* Background ambient glow */}
      <div className="fixed inset-0 pointer-events-none mesh-bg">
        <div className="absolute top-[-10%] left-[15%] w-[500px] h-[500px] bg-accent/[0.04] rounded-full blur-[140px]" />
        <div className="absolute bottom-[-5%] right-[20%] w-[400px] h-[400px] bg-accent-amber/[0.03] rounded-full blur-[120px]" />
        <div className="absolute top-[40%] right-[10%] w-[300px] h-[300px] bg-accent-cyan/[0.02] rounded-full blur-[100px]" />
      </div>
      
      <Navigation onOpenCommandPalette={cmdPalette.open} />
      <main className="flex-1 md:ml-64 relative overflow-x-hidden min-h-screen">
        {/* Top bar with notification bell */}
        <div className="sticky top-0 z-40 flex justify-end items-center px-6 md:px-10 pt-4 pb-2">
          <NotificationBell onClick={notifications.open} unreadCount={notifications.unreadCount} />
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-10 pb-10">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/scan" element={<ReceiptScanner />} />
            <Route path="/review" element={<ExpenseReview />} />
            <Route path="/profile" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {/* Global overlays */}
      <CommandPalette isOpen={cmdPalette.isOpen} onClose={cmdPalette.close} />
      <NotificationPanel
        isOpen={notifications.isOpen}
        onClose={notifications.close}
        notifications={notifications.notifications}
        onMarkRead={notifications.markRead}
        onMarkAllRead={notifications.markAllRead}
        onClearAll={notifications.clearAll}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
