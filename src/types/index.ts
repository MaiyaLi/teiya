export type TaskPriority = 'low' | 'medium' | 'high';
export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly';
export type HabitFrequency = 'daily' | 'weekdays' | 'custom';
export type NavigationTab = 'today' | 'planner' | 'habits' | 'money' | 'vault' | 'insights';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  startDate?: string; // YYYY-MM-DD
  dueDate?: string;   // YYYY-MM-DD (optional)
  dueTime?: string;  // HH:mm
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  recurrence: RecurrenceRule;
  reminderMinutesBefore?: number;
  isSample?: boolean;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  frequency: HabitFrequency;
  target: {
    value: number;
    unit: string;
  };
  preferredTime?: string;
  startDate: string;
  completions: Record<string, boolean>; // 'YYYY-MM-DD' -> true
  currentStreak: number;
  bestStreak: number;
  isSample?: boolean;
}

export interface InboxItem {
  id: string;
  content: string;
  typeHint: 'idea' | 'task' | 'reminder' | 'shopping' | 'link' | 'note';
  processed: boolean;
  archived: boolean;
  createdAt: string;
  isSample?: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface ShoppingListItem {
  id: string;
  name: string;
  quantity?: string;
  completed: boolean;
  category?: string;
}

export interface ShoppingList {
  id: string;
  name: string;
  icon: string;
  items: ShoppingListItem[];
  createdAt: string;
  isSample?: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface PersonalChecklist {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  items: ChecklistItem[];
  isTemplate: boolean;
  createdAt: string;
  isSample?: boolean;
}

export interface SavedLink {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  createdAt: string;
  isSample?: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  type: 'task' | 'habit' | 'personal';
  date: string;
  time: string;
  repeating: 'none' | 'daily' | 'weekly' | 'monthly';
  completed: boolean;
  snoozedUntil?: string;
  relatedItemId?: string;
  isSample?: boolean;
}

export interface DailyReflection {
  id: string;
  date: string; // YYYY-MM-DD
  completedTasksCount: number;
  habitCount: number;
  calmMoment: string;
  tomorrowFocus: string;
  notes: string;
  completedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  greetingNote: string;
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

export interface SmartFocusItem {
  task: Task;
  score: number;
  reasons: string[];
}

// ================= MONEY TRACKER ENTITIES =================

export interface FinancialSettings {
  startingBalance: number;
  currency: string;
  updatedAt: string;
}

export interface IncomeTransaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseTransaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  linkedShoppingItemId?: string;
  createdAt: string;
  updatedAt: string;
}

export type ShoppingItemPriority = 'high' | 'medium' | 'low';
export type ShoppingItemStatus = 'not_purchased' | 'purchased' | 'removed';

export interface PlannedShoppingItem {
  id: string;
  name: string;
  estimatedPrice: number;
  category: string;
  priority: ShoppingItemPriority;
  status: ShoppingItemStatus;
  targetPurchaseDate?: string;
  note?: string;
  linkedExpenseId?: string;
  createdAt: string;
  updatedAt: string;
}

export type SavingsActivityType = 'contribution' | 'withdrawal';

export interface SavingsActivity {
  id: string;
  goalId: string;
  type: SavingsActivityType;
  amount: number;
  date: string;
  note?: string;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate?: string;
  description?: string;
  status: 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export type BudgetPeriod = 'daily' | 'weekly' | 'monthly';

export interface Budget {
  id: string;
  name: string;
  amount: number;
  period: BudgetPeriod;
  category?: string; // 'all' or specific category
  startDate: string;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}
