import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Task,
  Habit,
  InboxItem,
  Note,
  ShoppingList,
  PersonalChecklist,
  SavedLink,
  Reminder,
  DailyReflection,
  UserProfile,
  NavigationTab,
  SmartFocusItem,
  RecurrenceRule,
  FinancialSettings,
  IncomeTransaction,
  ExpenseTransaction,
  PlannedShoppingItem,
  SavingsActivity,
  SavingsGoal,
  Budget,
} from '../types';
import { isSameMonth } from '../utils/moneyFormatters';
import {
  getInitialTasks,
  getInitialHabits,
  getInitialInbox,
  getInitialNotes,
  getInitialShoppingLists,
  getInitialChecklists,
  getInitialLinks,
  getInitialReminders,
  getInitialReflections,
  initialProfile,
  getFormattedDate,
} from '../data/initialData';

interface AppContextType {
  // Navigation & View
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  isLifeInboxOpen: boolean;
  setIsLifeInboxOpen: (open: boolean) => void;
  isDailyReviewOpen: boolean;
  setIsDailyReviewOpen: (open: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isRemindersOpen: boolean;
  setIsRemindersOpen: (open: boolean) => void;
  isAboutOpen: boolean;
  setIsAboutOpen: (open: boolean) => void;
  showSplashScreen: boolean;
  setShowSplashScreen: (show: boolean) => void;

  // Active Modals
  activeModal: 'none' | 'task' | 'habit' | 'note' | 'reminder' | 'shopping' | 'checklist' | 'link';
  setActiveModal: (modal: 'none' | 'task' | 'habit' | 'note' | 'reminder' | 'shopping' | 'checklist' | 'link') => void;
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;
  editingHabit: Habit | null;
  setEditingHabit: (habit: Habit | null) => void;
  editingNote: Note | null;
  setEditingNote: (note: Note | null) => void;
  editingChecklist: PersonalChecklist | null;
  setEditingChecklist: (checklist: PersonalChecklist | null) => void;

  // Device Layout Mode (Responsive full-width vs Mobile Simulator Frame)
  mobileViewMode: boolean;
  setMobileViewMode: (val: boolean | ((prev: boolean) => boolean)) => void;

  // User Profile & Settings
  profile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => void;
  toggleTheme: () => void;

  // Sync & Storage
  lastSyncTime: string;
  isOffline: boolean;
  exportDataJSON: () => void;
  importDataJSON: (jsonString: string) => boolean;
  resetToSampleData: () => void;
  clearSampleDataOnly: () => void;

  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompletion: (id: string) => void;

  // Smart Daily Focus
  smartFocusTasks: SmartFocusItem[];

  // Habits
  habits: Habit[];
  addHabit: (habit: Omit<Habit, 'id' | 'completions' | 'currentStreak' | 'bestStreak'>) => Habit;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitDay: (id: string, dateStr: string) => void;

  // Life Inbox
  inbox: InboxItem[];
  addInboxItem: (content: string, typeHint?: InboxItem['typeHint']) => void;
  updateInboxItem: (id: string, updates: Partial<InboxItem>) => void;
  deleteInboxItem: (id: string) => void;
  convertInboxItem: (id: string, targetType: 'task' | 'reminder' | 'note' | 'shopping') => void;

  // Vault - Notes
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  // Vault - Shopping Lists
  shoppingLists: ShoppingList[];
  addShoppingList: (name: string, icon?: string) => ShoppingList;
  renameShoppingList: (id: string, newName: string) => void;
  deleteShoppingList: (id: string) => void;
  addShoppingItem: (listId: string, item: { name: string; quantity?: string; category?: string }) => void;
  toggleShoppingItem: (listId: string, itemId: string) => void;
  deleteShoppingItem: (listId: string, itemId: string) => void;

  // Vault - Personal Checklists
  checklists: PersonalChecklist[];
  addChecklist: (checklist: Omit<PersonalChecklist, 'id' | 'createdAt'>) => void;
  updateChecklist: (checklistId: string, updates: Partial<PersonalChecklist>) => void;
  toggleChecklistItem: (checklistId: string, itemId: string) => void;
  resetChecklist: (checklistId: string) => void;
  deleteChecklist: (checklistId: string) => void;

  // Vault - Saved Links
  savedLinks: SavedLink[];
  addSavedLink: (link: Omit<SavedLink, 'id' | 'createdAt'>) => void;
  deleteSavedLink: (id: string) => void;

  // Reminders
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, 'id'>) => void;
  toggleReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes: number) => void;
  deleteReminder: (id: string) => void;

  // Daily Reflections
  reflections: DailyReflection[];
  saveReflection: (reflection: Omit<DailyReflection, 'id' | 'completedAt'>) => void;

  // ================= MONEY TRACKER =================
  financialSettings: FinancialSettings;
  updateStartingBalance: (startingBalance: number) => void;

  // Expenses
  expenses: ExpenseTransaction[];
  addExpense: (expense: Omit<ExpenseTransaction, 'id' | 'createdAt' | 'updatedAt'>) => ExpenseTransaction;
  updateExpense: (id: string, updates: Partial<ExpenseTransaction>) => void;
  deleteExpense: (id: string) => void;

  // Incomes
  incomes: IncomeTransaction[];
  addIncome: (income: Omit<IncomeTransaction, 'id' | 'createdAt' | 'updatedAt'>) => IncomeTransaction;
  updateIncome: (id: string, updates: Partial<IncomeTransaction>) => void;
  deleteIncome: (id: string) => void;

  // Shopping / Planned Purchases
  plannedShoppingItems: PlannedShoppingItem[];
  addPlannedShoppingItem: (item: Omit<PlannedShoppingItem, 'id' | 'createdAt' | 'updatedAt'>) => PlannedShoppingItem;
  updatePlannedShoppingItem: (id: string, updates: Partial<PlannedShoppingItem>) => void;
  deletePlannedShoppingItem: (id: string) => void;
  markShoppingItemPurchased: (id: string, recordAsExpense: boolean, customExpenseAmount?: number) => void;

  // Savings Goals & Activities
  savingsGoals: SavingsGoal[];
  savingsActivities: SavingsActivity[];
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'savedAmount' | 'status' | 'createdAt' | 'updatedAt'>) => SavingsGoal;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  deleteSavingsGoal: (id: string) => void;
  addSavingsContribution: (goalId: string, amount: number, date?: string, note?: string) => void;
  withdrawSavings: (goalId: string, amount: number, date?: string, note?: string) => boolean;

  // Budgets
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Budget;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  // Derived Financial Balances
  availableBalance: number;
  totalIncome: number;
  totalExpenses: number;
  totalSaved: number;
  todayIncome: number;
  todayExpenses: number;
  thisMonthIncome: number;
  thisMonthExpenses: number;
}

const STORAGE_KEY = 'teiya_app_companion_data_v1';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<NavigationTab>('today');
  const [isLifeInboxOpen, setIsLifeInboxOpen] = useState(false);
  const [isDailyReviewOpen, setIsDailyReviewOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [showSplashScreen, setShowSplashScreen] = useState(false);
  const [activeModal, setActiveModal] = useState<AppContextType['activeModal']>('none');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editingChecklist, setEditingChecklist] = useState<PersonalChecklist | null>(null);

  // Layout mode: Phone simulator preview vs fluid responsive
  const [mobileViewMode, setMobileViewMode] = useState(false);

  // Core Data States
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [inbox, setInbox] = useState<InboxItem[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>([]);
  const [checklists, setChecklists] = useState<PersonalChecklist[]>([]);
  const [savedLinks, setSavedLinks] = useState<SavedLink[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [reflections, setReflections] = useState<DailyReflection[]>([]);

  // Money Tracker Core States
  const [financialSettings, setFinancialSettings] = useState<FinancialSettings>({
    startingBalance: 0,
    currency: 'PHP',
    updatedAt: new Date().toISOString(),
  });
  const [expenses, setExpenses] = useState<ExpenseTransaction[]>([]);
  const [incomes, setIncomes] = useState<IncomeTransaction[]>([]);
  const [plannedShoppingItems, setPlannedShoppingItems] = useState<PlannedShoppingItem[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [savingsActivities, setSavingsActivities] = useState<SavingsActivity[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // Online / Offline listener
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initialization flag to avoid persisting before initial load
  const isInitialized = useRef(false);

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.tasks) setTasks(parsed.tasks);
        if (parsed.habits) setHabits(parsed.habits);
        if (parsed.inbox) setInbox(parsed.inbox);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.shoppingLists) setShoppingLists(parsed.shoppingLists);
        if (parsed.checklists) setChecklists(parsed.checklists);
        if (parsed.savedLinks) setSavedLinks(parsed.savedLinks);
        if (parsed.reminders) setReminders(parsed.reminders);
        if (parsed.reflections) setReflections(parsed.reflections);

        // Money Tracker migration & initialization
        if (parsed.financialSettings) setFinancialSettings(parsed.financialSettings);
        if (parsed.expenses) setExpenses(parsed.expenses);
        if (parsed.incomes) setIncomes(parsed.incomes);
        if (parsed.plannedShoppingItems) setPlannedShoppingItems(parsed.plannedShoppingItems);
        if (parsed.savingsGoals) setSavingsGoals(parsed.savingsGoals);
        if (parsed.savingsActivities) setSavingsActivities(parsed.savingsActivities);
        if (parsed.budgets) setBudgets(parsed.budgets);

        isInitialized.current = true;
        return;
      }
    } catch {
      console.warn('Could not parse stored Teiya data, initializing with sample defaults');
    }

    // Default seed
    setProfile(initialProfile);
    setTasks(getInitialTasks());
    setHabits(getInitialHabits());
    setInbox(getInitialInbox());
    setNotes(getInitialNotes());
    setShoppingLists(getInitialShoppingLists());
    setChecklists(getInitialChecklists());
    setSavedLinks(getInitialLinks());
    setReminders(getInitialReminders());
    setReflections(getInitialReflections());

    // Money tracker initializes clean with 0 starting balance and empty transactions
    setFinancialSettings({
      startingBalance: 0,
      currency: 'PHP',
      updatedAt: new Date().toISOString(),
    });
    setExpenses([]);
    setIncomes([]);
    setPlannedShoppingItems([]);
    setSavingsGoals([]);
    setSavingsActivities([]);
    setBudgets([]);

    isInitialized.current = true;
  }, []);

  // Persist whenever state changes
  useEffect(() => {
    if (!isInitialized.current) return;
    try {
      const payload = {
        profile,
        tasks,
        habits,
        inbox,
        notes,
        shoppingLists,
        checklists,
        savedLinks,
        reminders,
        reflections,
        financialSettings,
        expenses,
        incomes,
        plannedShoppingItems,
        savingsGoals,
        savingsActivities,
        budgets,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      console.error('Error saving Teiya state to local storage:', e);
    }
  }, [
    profile,
    tasks,
    habits,
    inbox,
    notes,
    shoppingLists,
    checklists,
    savedLinks,
    reminders,
    reflections,
    financialSettings,
    expenses,
    incomes,
    plannedShoppingItems,
    savingsGoals,
    savingsActivities,
    budgets,
  ]);

  // Apply Theme
  useEffect(() => {
    const isDark =
      profile.theme === 'dark' ||
      (profile.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [profile.theme]);

  // Profile update
  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...partial }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  // Reset to Sample Data
  const resetToSampleData = useCallback(() => {
    setProfile(initialProfile);
    setTasks(getInitialTasks());
    setHabits(getInitialHabits());
    setInbox(getInitialInbox());
    setNotes(getInitialNotes());
    setShoppingLists(getInitialShoppingLists());
    setChecklists(getInitialChecklists());
    setSavedLinks(getInitialLinks());
    setReminders(getInitialReminders());
    setReflections(getInitialReflections());
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Clear Sample Data only
  const clearSampleDataOnly = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.isSample));
    setHabits((prev) => prev.filter((h) => !h.isSample));
    setInbox((prev) => prev.filter((i) => !i.isSample));
    setNotes((prev) => prev.filter((n) => !n.isSample));
    setShoppingLists((prev) => prev.filter((s) => !s.isSample));
    setChecklists((prev) => prev.filter((c) => !c.isSample));
    setSavedLinks((prev) => prev.filter((l) => !l.isSample));
    setReminders((prev) => prev.filter((r) => !r.isSample));
  }, []);

  // Export JSON
  const exportDataJSON = useCallback(() => {
    const data = {
      teiyaVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile,
      tasks,
      habits,
      inbox,
      notes,
      shoppingLists,
      checklists,
      savedLinks,
      reminders,
      reflections,
      financialSettings,
      expenses,
      incomes,
      plannedShoppingItems,
      savingsGoals,
      savingsActivities,
      budgets,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teiya-backup-${getFormattedDate(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [
    profile,
    tasks,
    habits,
    inbox,
    notes,
    shoppingLists,
    checklists,
    savedLinks,
    reminders,
    reflections,
    financialSettings,
    expenses,
    incomes,
    plannedShoppingItems,
    savingsGoals,
    savingsActivities,
    budgets,
  ]);

  // Import JSON
  const importDataJSON = useCallback((jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.tasks) setTasks(data.tasks);
      if (data.habits) setHabits(data.habits);
      if (data.inbox) setInbox(data.inbox);
      if (data.notes) setNotes(data.notes);
      if (data.shoppingLists) setShoppingLists(data.shoppingLists);
      if (data.checklists) setChecklists(data.checklists);
      if (data.savedLinks) setSavedLinks(data.savedLinks);
      if (data.reminders) setReminders(data.reminders);
      if (data.reflections) setReflections(data.reflections);
      if (data.profile) setProfile(data.profile);

      if (data.financialSettings) setFinancialSettings(data.financialSettings);
      if (data.expenses) setExpenses(data.expenses);
      if (data.incomes) setIncomes(data.incomes);
      if (data.plannedShoppingItems) setPlannedShoppingItems(data.plannedShoppingItems);
      if (data.savingsGoals) setSavingsGoals(data.savingsGoals);
      if (data.savingsActivities) setSavingsActivities(data.savingsActivities);
      if (data.budgets) setBudgets(data.budgets);

      return true;
    } catch (e) {
      console.error('Failed to import JSON', e);
      return false;
    }
  }, []);

  // Next recurrence calculation helper
  const calculateNextDueDate = (currentDueDate: string, recurrence: RecurrenceRule): string => {
    const date = new Date(currentDueDate + 'T12:00:00');
    if (isNaN(date.getTime())) return getFormattedDate(1);
    if (recurrence === 'daily') {
      date.setDate(date.getDate() + 1);
    } else if (recurrence === 'weekly') {
      date.setDate(date.getDate() + 7);
    } else if (recurrence === 'monthly') {
      date.setMonth(date.getMonth() + 1);
    }
    return date.toISOString().split('T')[0];
  };

  // Task Operations
  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task => {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);

    // If task has a reminder time specified or dueDate, add linked reminder
    if (taskData.dueDate && taskData.dueTime) {
      const newReminder: Reminder = {
        id: `rem-${Date.now()}`,
        title: taskData.title,
        type: 'task',
        date: taskData.dueDate,
        time: taskData.dueTime,
        repeating: taskData.recurrence,
        completed: false,
        relatedItemId: newTask.id,
      };
      setReminders((prev) => [newReminder, ...prev]);
    }

    return newTask;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: now } : t))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setReminders((prev) => prev.filter((r) => r.relatedItemId !== id));
  }, []);

  const toggleTaskCompletion = useCallback((id: string) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const isNowCompleted = !target.completed;
      const now = new Date().toISOString();

      const updatedList = prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: isNowCompleted,
              completedAt: isNowCompleted ? now : undefined,
              updatedAt: now,
            }
          : t
      );

      // Requirement 7: Completed recurring tasks should generate next scheduled occurrence
      if (isNowCompleted && target.recurrence !== 'none') {
        const nextDueDate = target.dueDate ? calculateNextDueDate(target.dueDate, target.recurrence) : undefined;
        const recurringTask: Task = {
          ...target,
          id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          startDate: target.startDate || target.dueDate,
          dueDate: nextDueDate,
          completed: false,
          completedAt: undefined,
          createdAt: now,
          updatedAt: now,
          isSample: false,
        };
        return [recurringTask, ...updatedList];
      }

      return updatedList;
    });
  }, []);

  // Smart Daily Focus recommendation rules
  // Requirement 6:
  // Overdue: +50, Due today: +40, High priority: +30, Medium: +20, Low: +10, Due tomorrow: +15
  // Display the 3 highest scoring tasks with explanation.
  const smartFocusTasks = useMemo((): SmartFocusItem[] => {
    const todayStr = getFormattedDate(0);
    const tomorrowStr = getFormattedDate(1);

    const incompleteTasks = tasks.filter((t) => !t.completed);

    const scored = incompleteTasks.map((task) => {
      let score = 0;
      const reasons: string[] = [];

      // Due date checks
      if (task.dueDate) {
        if (task.dueDate < todayStr) {
          score += 50;
          reasons.push('This task is overdue');
        } else if (task.dueDate === todayStr) {
          score += 40;
          reasons.push('This deadline is today');
        } else if (task.dueDate === tomorrowStr) {
          score += 15;
          reasons.push('Due tomorrow');
        }
      }

      // Priority checks
      if (task.priority === 'high') {
        score += 30;
        reasons.push('Marked as high priority');
      } else if (task.priority === 'medium') {
        score += 20;
        reasons.push('Medium priority responsibility');
      } else if (task.priority === 'low') {
        score += 10;
        reasons.push('Everyday task');
      }

      return {
        task,
        score,
        reasons,
      };
    });

    // Sort descending by score, take top 3
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }, [tasks]);

  // Habit Operations
  const addHabit = useCallback((data: Omit<Habit, 'id' | 'completions' | 'currentStreak' | 'bestStreak'>): Habit => {
    const newHabit: Habit = {
      ...data,
      id: `habit-${Date.now()}`,
      completions: {},
      currentStreak: 0,
      bestStreak: 0,
    };
    setHabits((prev) => [newHabit, ...prev]);

    if (data.preferredTime) {
      const today = getFormattedDate(0);
      setReminders((prev) => [
        {
          id: `rem-habit-${newHabit.id}`,
          title: `Habit: ${newHabit.name}`,
          type: 'habit',
          date: today,
          time: data.preferredTime || '08:00',
          repeating: 'daily',
          completed: false,
          relatedItemId: newHabit.id,
        },
        ...prev,
      ]);
    }

    return newHabit;
  }, []);

  const updateHabit = useCallback((id: string, updates: Partial<Habit>) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...updates } : h)));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setReminders((prev) => prev.filter((r) => r.relatedItemId !== id));
  }, []);

  const toggleHabitDay = useCallback((habitId: string, dateStr: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentVal = !!h.completions[dateStr];
        const newCompletions = { ...h.completions, [dateStr]: !currentVal };

        // Calculate new streak
        const todayStr = getFormattedDate(0);
        let streak = 0;
        let checkDate = new Date(todayStr + 'T12:00:00');

        // Check backwards
        for (let i = 0; i < 365; i++) {
          const ds = checkDate.toISOString().split('T')[0];
          if (newCompletions[ds]) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else if (i === 0) {
            // If today is not done, check if yesterday was done
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }

        const newBestStreak = Math.max(streak, h.bestStreak || 0);

        return {
          ...h,
          completions: newCompletions,
          currentStreak: streak,
          bestStreak: newBestStreak,
        };
      })
    );
  }, []);

  // Life Inbox Operations
  const addInboxItem = useCallback((content: string, typeHint: InboxItem['typeHint'] = 'idea') => {
    if (!content.trim()) return;
    const item: InboxItem = {
      id: `inbox-${Date.now()}`,
      content: content.trim(),
      typeHint,
      processed: false,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    setInbox((prev) => [item, ...prev]);
  }, []);

  const updateInboxItem = useCallback((id: string, updates: Partial<InboxItem>) => {
    setInbox((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)));
  }, []);

  const deleteInboxItem = useCallback((id: string) => {
    setInbox((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // Convert inbox item into Task, Reminder, Note, or Shopping List item
  const convertInboxItem = useCallback(
    (id: string, targetType: 'task' | 'reminder' | 'note' | 'shopping') => {
      const item = inbox.find((i) => i.id === id);
      if (!item) return;

      const today = getFormattedDate(0);

      if (targetType === 'task') {
        addTask({
          title: item.content,
          description: 'Converted from Life Inbox',
          category: 'Personal',
          priority: 'medium',
          startDate: today,
          dueDate: today,
          completed: false,
          recurrence: 'none',
        });
      } else if (targetType === 'reminder') {
        addReminder({
          title: item.content,
          type: 'personal',
          date: today,
          time: '12:00',
          repeating: 'none',
          completed: false,
        });
      } else if (targetType === 'note') {
        addNote({
          title: item.content.slice(0, 40),
          content: item.content,
          category: 'Personal',
          pinned: false,
          archived: false,
        });
      } else if (targetType === 'shopping') {
        if (shoppingLists.length > 0) {
          addShoppingItem(shoppingLists[0].id, { name: item.content });
        } else {
          addShoppingList('Shopping List');
        }
      }

      // Mark as processed
      updateInboxItem(id, { processed: true });
    },
    [inbox, addTask, shoppingLists]
  );

  // Vault: Notes
  const addNote = useCallback((data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
    const now = new Date().toISOString();
    const newNote: Note = {
      ...data,
      id: `note-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [newNote, ...prev]);
    return newNote;
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    const now = new Date().toISOString();
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: now } : n)));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Vault: Shopping Lists
  const addShoppingList = useCallback((name: string, icon: string = 'shopping-bag'): ShoppingList => {
    const newList: ShoppingList = {
      id: `shop-${Date.now()}`,
      name: name.trim() || 'New List',
      icon,
      items: [],
      createdAt: getFormattedDate(0),
    };
    setShoppingLists((prev) => [...prev, newList]);
    return newList;
  }, []);

  const renameShoppingList = useCallback((id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setShoppingLists((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name: trimmed } : s))
    );
  }, []);

  const deleteShoppingList = useCallback((id: string) => {
    setShoppingLists((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addShoppingItem = useCallback(
    (listId: string, item: { name: string; quantity?: string; category?: string }) => {
      const newItem = {
        id: `item-${Date.now()}`,
        name: item.name.trim(),
        quantity: item.quantity?.trim() || undefined,
        category: item.category?.trim() || undefined,
        completed: false,
      };
      setShoppingLists((prev) =>
        prev.map((list) =>
          list.id === listId ? { ...list, items: [...list.items, newItem] } : list
        )
      );
    },
    []
  );

  const toggleShoppingItem = useCallback((listId: string, itemId: string) => {
    setShoppingLists((prev) =>
      prev.map((list) => {
        if (list.id !== listId) return list;
        return {
          ...list,
          items: list.items.map((it) => (it.id === itemId ? { ...it, completed: !it.completed } : it)),
        };
      })
    );
  }, []);

  const deleteShoppingItem = useCallback((listId: string, itemId: string) => {
    setShoppingLists((prev) =>
      prev.map((list) => {
        if (list.id !== listId) return list;
        return {
          ...list,
          items: list.items.filter((it) => it.id !== itemId),
        };
      })
    );
  }, []);

  // Vault: Personal Checklists
  const addChecklist = useCallback((data: Omit<PersonalChecklist, 'id' | 'createdAt'>) => {
    const newChecklist: PersonalChecklist = {
      ...data,
      id: `check-${Date.now()}`,
      createdAt: getFormattedDate(0),
    };
    setChecklists((prev) => [...prev, newChecklist]);
  }, []);

  const updateChecklist = useCallback((checklistId: string, updates: Partial<PersonalChecklist>) => {
    setChecklists((prev) =>
      prev.map((c) => (c.id === checklistId ? { ...c, ...updates } : c))
    );
  }, []);

  const toggleChecklistItem = useCallback((checklistId: string, itemId: string) => {
    setChecklists((prev) =>
      prev.map((c) => {
        if (c.id !== checklistId) return c;
        return {
          ...c,
          items: c.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)),
        };
      })
    );
  }, []);

  const resetChecklist = useCallback((checklistId: string) => {
    setChecklists((prev) =>
      prev.map((c) => {
        if (c.id !== checklistId) return c;
        return {
          ...c,
          items: c.items.map((it) => ({ ...it, done: false })),
        };
      })
    );
  }, []);

  const deleteChecklist = useCallback((checklistId: string) => {
    setChecklists((prev) => prev.filter((c) => c.id !== checklistId));
  }, []);

  // Vault: Saved Links
  const addSavedLink = useCallback((link: Omit<SavedLink, 'id' | 'createdAt'>) => {
    const newLink: SavedLink = {
      ...link,
      id: `link-${Date.now()}`,
      createdAt: getFormattedDate(0),
    };
    setSavedLinks((prev) => [newLink, ...prev]);
  }, []);

  const deleteSavedLink = useCallback((id: string) => {
    setSavedLinks((prev) => prev.filter((l) => l.id !== id));
  }, []);

  // Reminders
  const addReminder = useCallback((reminderData: Omit<Reminder, 'id'>) => {
    const newRem: Reminder = {
      ...reminderData,
      id: `rem-${Date.now()}`,
    };
    setReminders((prev) => [newRem, ...prev]);
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  }, []);

  const snoozeReminder = useCallback((id: string, minutes: number) => {
    const snoozeDate = new Date(Date.now() + minutes * 60 * 1000);
    const timeStr = snoozeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const dateStr = snoozeDate.toISOString().split('T')[0];

    setReminders((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              date: dateStr,
              time: timeStr,
              snoozedUntil: snoozeDate.toISOString(),
            }
          : r
      )
    );
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Daily Reflection
  const saveReflection = useCallback((data: Omit<DailyReflection, 'id' | 'completedAt'>) => {
    const newReflection: DailyReflection = {
      ...data,
      id: `ref-${Date.now()}`,
      completedAt: new Date().toISOString(),
    };
    setReflections((prev) => [newReflection, ...prev]);
  }, []);

  // ================= MONEY TRACKER CALCULATIONS & ACTIONS =================

  const totalIncome = useMemo(() => {
    return incomes.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [incomes]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [expenses]);

  const totalSavingsContributions = useMemo(() => {
    return savingsActivities
      .filter((a) => a.type === 'contribution')
      .reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [savingsActivities]);

  const totalSavingsWithdrawals = useMemo(() => {
    return savingsActivities
      .filter((a) => a.type === 'withdrawal')
      .reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [savingsActivities]);

  const totalSaved = useMemo(() => {
    return savingsGoals.reduce((acc, g) => acc + (Number(g.savedAmount) || 0), 0);
  }, [savingsGoals]);

  const availableBalance = useMemo(() => {
    const start = Number(financialSettings.startingBalance) || 0;
    return start + totalIncome - totalExpenses - totalSavingsContributions + totalSavingsWithdrawals;
  }, [financialSettings.startingBalance, totalIncome, totalExpenses, totalSavingsContributions, totalSavingsWithdrawals]);

  const todayStr = useMemo(() => getFormattedDate(0), []);

  const todayIncome = useMemo(() => {
    return incomes
      .filter((item) => item.date === todayStr)
      .reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [incomes, todayStr]);

  const todayExpenses = useMemo(() => {
    return expenses
      .filter((item) => item.date === todayStr)
      .reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [expenses, todayStr]);

  const thisMonthIncome = useMemo(() => {
    return incomes
      .filter((item) => isSameMonth(item.date, todayStr))
      .reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [incomes, todayStr]);

  const thisMonthExpenses = useMemo(() => {
    return expenses
      .filter((item) => isSameMonth(item.date, todayStr))
      .reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  }, [expenses, todayStr]);

  const updateStartingBalance = useCallback((startingBalance: number) => {
    const valid = Math.max(0, isNaN(startingBalance) ? 0 : startingBalance);
    setFinancialSettings((prev) => ({
      ...prev,
      startingBalance: valid,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const addExpense = useCallback((expense: Omit<ExpenseTransaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newExpense: ExpenseTransaction = {
      ...expense,
      id: 'exp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      amount: Math.max(0, Number(expense.amount) || 0),
      createdAt: now,
      updatedAt: now,
    };
    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<ExpenseTransaction>) => {
    const now = new Date().toISOString();
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              ...updates,
              amount: updates.amount !== undefined ? Math.max(0, Number(updates.amount) || 0) : e.amount,
              updatedAt: now,
            }
          : e
      )
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setPlannedShoppingItems((prev) =>
      prev.map((p) => (p.linkedExpenseId === id ? { ...p, linkedExpenseId: undefined, status: 'not_purchased' } : p))
    );
  }, []);

  const addIncome = useCallback((income: Omit<IncomeTransaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newIncome: IncomeTransaction = {
      ...income,
      id: 'inc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      amount: Math.max(0, Number(income.amount) || 0),
      createdAt: now,
      updatedAt: now,
    };
    setIncomes((prev) => [newIncome, ...prev]);
    return newIncome;
  }, []);

  const updateIncome = useCallback((id: string, updates: Partial<IncomeTransaction>) => {
    const now = new Date().toISOString();
    setIncomes((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              ...updates,
              amount: updates.amount !== undefined ? Math.max(0, Number(updates.amount) || 0) : i.amount,
              updatedAt: now,
            }
          : i
      )
    );
  }, []);

  const deleteIncome = useCallback((id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addPlannedShoppingItem = useCallback((item: Omit<PlannedShoppingItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newItem: PlannedShoppingItem = {
      ...item,
      id: 'shop_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      estimatedPrice: Math.max(0, Number(item.estimatedPrice) || 0),
      createdAt: now,
      updatedAt: now,
    };
    setPlannedShoppingItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const updatePlannedShoppingItem = useCallback((id: string, updates: Partial<PlannedShoppingItem>) => {
    const now = new Date().toISOString();
    setPlannedShoppingItems((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              estimatedPrice:
                updates.estimatedPrice !== undefined
                  ? Math.max(0, Number(updates.estimatedPrice) || 0)
                  : p.estimatedPrice,
              updatedAt: now,
            }
          : p
      )
    );
  }, []);

  const deletePlannedShoppingItem = useCallback((id: string) => {
    setPlannedShoppingItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const markShoppingItemPurchased = useCallback(
    (id: string, recordAsExpense: boolean, customExpenseAmount?: number) => {
      const now = new Date().toISOString();
      setPlannedShoppingItems((prev) => {
        const item = prev.find((p) => p.id === id);
        if (!item) return prev;

        let linkedExpenseId = item.linkedExpenseId;
        if (recordAsExpense && !linkedExpenseId) {
          const expenseAmount = customExpenseAmount !== undefined ? customExpenseAmount : item.estimatedPrice;
          const newExp: ExpenseTransaction = {
            id: 'exp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
            description: `Purchase: ${item.name}`,
            amount: Math.max(0, Number(expenseAmount) || 0),
            category: item.category || 'Shopping',
            date: getFormattedDate(0),
            linkedShoppingItemId: item.id,
            note: item.note,
            createdAt: now,
            updatedAt: now,
          };
          setExpenses((current) => [newExp, ...current]);
          linkedExpenseId = newExp.id;
        }

        return prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: 'purchased',
                linkedExpenseId,
                updatedAt: now,
              }
            : p
        );
      });
    },
    []
  );

  const addSavingsGoal = useCallback(
    (goal: Omit<SavingsGoal, 'id' | 'savedAmount' | 'status' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newGoal: SavingsGoal = {
        ...goal,
        id: 'goal_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        targetAmount: Math.max(0, Number(goal.targetAmount) || 0),
        savedAmount: 0,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };
      setSavingsGoals((prev) => [newGoal, ...prev]);
      return newGoal;
    },
    []
  );

  const updateSavingsGoal = useCallback((id: string, updates: Partial<SavingsGoal>) => {
    const now = new Date().toISOString();
    setSavingsGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              ...updates,
              targetAmount:
                updates.targetAmount !== undefined ? Math.max(0, Number(updates.targetAmount) || 0) : g.targetAmount,
              savedAmount:
                updates.savedAmount !== undefined ? Math.max(0, Number(updates.savedAmount) || 0) : g.savedAmount,
              updatedAt: now,
            }
          : g
      )
    );
  }, []);

  const deleteSavingsGoal = useCallback((id: string) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
    setSavingsActivities((prev) => prev.filter((a) => a.goalId !== id));
  }, []);

  const addSavingsContribution = useCallback((goalId: string, amount: number, date?: string, note?: string) => {
    const validAmount = Math.max(0, Number(amount) || 0);
    if (validAmount <= 0) return;
    const now = new Date().toISOString();
    const targetDate = date || getFormattedDate(0);

    const activity: SavingsActivity = {
      id: 'sav_act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      goalId,
      type: 'contribution',
      amount: validAmount,
      date: targetDate,
      note,
      createdAt: now,
    };

    setSavingsActivities((prev) => [activity, ...prev]);
    setSavingsGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const newSaved = g.savedAmount + validAmount;
        return {
          ...g,
          savedAmount: newSaved,
          status: newSaved >= g.targetAmount ? 'completed' : g.status,
          updatedAt: now,
        };
      })
    );
  }, []);

  const withdrawSavings = useCallback((goalId: string, amount: number, date?: string, note?: string): boolean => {
    const validAmount = Math.max(0, Number(amount) || 0);
    if (validAmount <= 0) return false;

    let success = false;
    const now = new Date().toISOString();
    const targetDate = date || getFormattedDate(0);

    setSavingsGoals((prev) => {
      const goal = prev.find((g) => g.id === goalId);
      if (!goal || goal.savedAmount < validAmount) {
        return prev;
      }
      success = true;
      const newSaved = Math.max(0, goal.savedAmount - validAmount);
      return prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              savedAmount: newSaved,
              status: newSaved < g.targetAmount && g.status === 'completed' ? 'active' : g.status,
              updatedAt: now,
            }
          : g
      );
    });

    if (success) {
      const activity: SavingsActivity = {
        id: 'sav_act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        goalId,
        type: 'withdrawal',
        amount: validAmount,
        date: targetDate,
        note,
        createdAt: now,
      };
      setSavingsActivities((prev) => [activity, ...prev]);
    }

    return success;
  }, []);

  const addBudget = useCallback((budget: Omit<Budget, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newBudget: Budget = {
      ...budget,
      id: 'bgt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      amount: Math.max(0, Number(budget.amount) || 0),
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    setBudgets((prev) => [newBudget, ...prev]);
    return newBudget;
  }, []);

  const updateBudget = useCallback((id: string, updates: Partial<Budget>) => {
    const now = new Date().toISOString();
    setBudgets((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              ...updates,
              amount: updates.amount !== undefined ? Math.max(0, Number(updates.amount) || 0) : b.amount,
              updatedAt: now,
            }
          : b
      )
    );
  }, []);

  const deleteBudget = useCallback((id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const value = {
    activeTab,
    setActiveTab,
    isLifeInboxOpen,
    setIsLifeInboxOpen,
    isDailyReviewOpen,
    setIsDailyReviewOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    isRemindersOpen,
    setIsRemindersOpen,
    isAboutOpen,
    setIsAboutOpen,
    showSplashScreen,
    setShowSplashScreen,
    activeModal,
    setActiveModal,
    editingTask,
    setEditingTask,
    editingHabit,
    setEditingHabit,
    editingNote,
    setEditingNote,
    editingChecklist,
    setEditingChecklist,
    mobileViewMode,
    setMobileViewMode,
    profile,
    updateProfile,
    toggleTheme,
    lastSyncTime,
    isOffline,
    exportDataJSON,
    importDataJSON,
    resetToSampleData,
    clearSampleDataOnly,
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    smartFocusTasks,
    habits,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitDay,
    inbox,
    addInboxItem,
    updateInboxItem,
    deleteInboxItem,
    convertInboxItem,
    notes,
    addNote,
    updateNote,
    deleteNote,
    shoppingLists,
    addShoppingList,
    renameShoppingList,
    deleteShoppingList,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    checklists,
    addChecklist,
    updateChecklist,
    toggleChecklistItem,
    resetChecklist,
    deleteChecklist,
    savedLinks,
    addSavedLink,
    deleteSavedLink,
    reminders,
    addReminder,
    toggleReminder,
    snoozeReminder,
    deleteReminder,
    reflections,
    saveReflection,
    // Money Tracker
    financialSettings,
    updateStartingBalance,
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
    incomes,
    addIncome,
    updateIncome,
    deleteIncome,
    plannedShoppingItems,
    addPlannedShoppingItem,
    updatePlannedShoppingItem,
    deletePlannedShoppingItem,
    markShoppingItemPurchased,
    savingsGoals,
    savingsActivities,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    addSavingsContribution,
    withdrawSavings,
    budgets,
    addBudget,
    updateBudget,
    deleteBudget,
    availableBalance,
    totalIncome,
    totalExpenses,
    totalSaved,
    todayIncome,
    todayExpenses,
    thisMonthIncome,
    thisMonthExpenses,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
