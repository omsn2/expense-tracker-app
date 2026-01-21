import { useState } from 'react';
import { Settings, Sparkles } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import BottomNav from './components/BottomNav';
import TransactionModal from './components/TransactionModal';
import VoiceCommand from './components/VoiceCommand';
import PremiumModal from './components/PremiumModal';
import AddModal from './components/AddModal';
import TaskModal from './components/TaskModal';
import PlanModal from './components/PlanModal';
import DiaryModal from './components/DiaryModal';
import Home from './pages/Home';
import Tasks from './pages/Tasks';
import Plans from './pages/Plans';
import SettingsPage from './pages/Settings';
import Diary from './pages/Diary';
import './App.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState('home');
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isDiaryModalOpen, setIsDiaryModalOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState<number | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null);
  const [editingDiaryId, setEditingDiaryId] = useState<number | null>(null);
  const [transactionInitialType, setTransactionInitialType] = useState<'expense' | 'income'>('expense');
  const { transactions, tasks, plans, diaryEntries, isLoading } = useApp();

  const handleEditTransaction = (id: number) => {
    setEditingTransactionId(id);
    setTransactionInitialType('expense'); // Default
    setIsTransactionModalOpen(true);
  };

  const handleCloseTransactionModal = () => {
    setIsTransactionModalOpen(false);
    setEditingTransactionId(null);
  };

  const handleEditTask = (id: number) => {
    setEditingTaskId(id);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
    setEditingTaskId(null);
  };

  const handleEditPlan = (id: number) => {
    setEditingPlanId(id);
    setIsPlanModalOpen(true);
  };

  const handleClosePlanModal = () => {
    setIsPlanModalOpen(false);
    setEditingPlanId(null);
  };

  const handleEditDiary = (id: number) => {
    setEditingDiaryId(id);
    setIsDiaryModalOpen(true);
  };

  const handleCloseDiaryModal = () => {
    setIsDiaryModalOpen(false);
    setEditingDiaryId(null);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const handleShowPremium = () => {
    setIsPremiumModalOpen(true);
  };

  const handleAddTransaction = () => {
    setTransactionInitialType('expense');
    setIsTransactionModalOpen(true);
  };

  const handleAddIncome = () => {
    setTransactionInitialType('income');
    setIsTransactionModalOpen(true);
  };

  const handleAddExpense = () => {
    setTransactionInitialType('expense');
    setIsTransactionModalOpen(true);
  };

  const handleAddTask = () => {
    setIsTaskModalOpen(true);
  };

  const handleAddPlan = () => {
    setIsPlanModalOpen(true);
  };

  const handleAddDiary = () => {
    setIsDiaryModalOpen(true);
  };

  const editingTransaction = editingTransactionId
    ? transactions.find(t => t.id === editingTransactionId)
    : undefined;

  const editingTask = editingTaskId
    ? tasks.find(t => t.id === editingTaskId)
    : undefined;

  const editingPlan = editingPlanId
    ? plans.find(p => p.id === editingPlanId)
    : undefined;

  const editingDiaryEntry = editingDiaryId
    ? diaryEntries.find(d => d.id === editingDiaryId)
    : undefined;

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <h2 className="gradient-text">FinFlow</h2>
        <p className="text-secondary">Loading your data...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Settings Button - Inside scrollable area */}
      <button
        className="settings-fab"
        onClick={() => setActiveTab('settings')}
        aria-label="Settings"
      >
        <Settings size={24} />
      </button>

      <main className="app-main">
        {activeTab === 'home' && (
          <Home
            onEditTransaction={handleEditTransaction}
            onAddIncome={handleAddIncome}
            onAddExpense={handleAddExpense}
          />
        )}
        {activeTab === 'tasks' && <Tasks onEdit={handleEditTask} />}
        {activeTab === 'plans' && <Plans onEdit={handleEditPlan} />}
        {activeTab === 'diary' && <Diary onEdit={handleEditDiary} />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>

      <BottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onQuickAddClick={() => setIsAddModalOpen(prev => !prev)}
      />

      {/* Quick Add / Voice Command FAB */}
      <button
        className="voice-fab"
        onClick={() => setIsVoiceOpen(true)}
        aria-label="Quick Add"
      >
        <Sparkles size={24} />
      </button>

      {/* Add Modal - Semi-circular pattern */}
      <AddModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTransaction={handleAddTransaction}
        onAddTask={handleAddTask}
        onAddPlan={handleAddPlan}
        onAddDiary={handleAddDiary}
      />

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={handleCloseTransactionModal}
        transaction={editingTransaction}
        initialType={transactionInitialType}
      />

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={handleCloseTaskModal}
        task={editingTask}
      />

      {/* Plan Modal */}
      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={handleClosePlanModal}
        plan={editingPlan}
      />

      {/* Diary Modal */}
      <DiaryModal
        isOpen={isDiaryModalOpen}
        onClose={handleCloseDiaryModal}
        entry={editingDiaryEntry}
      />

      {/* Voice Command - Keep separate for Quick Add via voice/text */}
      <VoiceCommand
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onShowPremium={handleShowPremium}
      />

      {/* Premium Modal */}
      <PremiumModal
        isOpen={isPremiumModalOpen}
        onClose={() => setIsPremiumModalOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
