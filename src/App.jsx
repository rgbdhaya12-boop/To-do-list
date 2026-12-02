import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import AuthScreen from './components/auth/AuthScreen';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import ToastContainer from './components/ui/ToastContainer';
import TaskModal from './components/tasks/TaskModal';
import DashboardView from './components/dashboard/DashboardView';
import AiGoalPlannerView from './components/planner/AiGoalPlannerView';
import SmartDailyPlannerView from './components/planner/SmartDailyPlannerView';
import TaskManagerView from './components/tasks/TaskManagerView';
import FocusModeView from './components/focus/FocusModeView';
import CalendarTimelineView from './components/calendar/CalendarTimelineView';
import SmartRecoveryView from './components/recovery/SmartRecoveryView';
import LifeBalanceView from './components/balance/LifeBalanceView';
import ProductivityInsightsView from './components/insights/ProductivityInsightsView';
import GamificationView from './components/gamification/GamificationView';
import FutureSelfView from './components/future/FutureSelfView';

function WorkspaceShell() {
  const { user, authLoading, workspaceLoading, activeView } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [modalDefaultDate, setModalDefaultDate] = useState(null);

  const openNewTask = (defaultDate = null) => {
    setEditingTask(null);
    setModalDefaultDate(defaultDate);
    setTaskModalOpen(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setModalDefaultDate(null);
    setTaskModalOpen(true);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-cosmos-950 flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center shadow-glow animate-pulse">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Initializing TASKVERSE...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen />
        <ToastContainer />
      </>
    );
  }

  const renderActiveView = () => {
    if (workspaceLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          <p className="text-sm text-slate-400">Loading your personalized planner...</p>
        </div>
      );
    }

    switch (activeView) {
      case 'dashboard':
        return <DashboardView onOpenNewTask={() => openNewTask()} />;
      case 'ai-planner':
        return <AiGoalPlannerView />;
      case 'daily-planner':
        return <SmartDailyPlannerView />;
      case 'tasks':
        return <TaskManagerView onOpenNewTask={() => openNewTask()} onEditTask={openEditTask} />;
      case 'focus':
        return <FocusModeView />;
      case 'calendar':
        return (
          <CalendarTimelineView
            onOpenNewTaskForDate={(dateStr) => openNewTask(dateStr)}
            onEditTask={openEditTask}
          />
        );
      case 'recovery':
        return <SmartRecoveryView />;
      case 'balance':
        return <LifeBalanceView />;
      case 'insights':
        return <ProductivityInsightsView />;
      case 'gamification':
        return <GamificationView />;
      case 'future-self':
        return <FutureSelfView />;
      default:
        return <DashboardView onOpenNewTask={() => openNewTask()} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-cosmos-950 mesh-bg flex">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenQuickTask={() => openNewTask()}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        initialTask={editingTask}
        defaultDate={modalDefaultDate}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <WorkspaceShell />
    </AppProvider>
  );
}

