import React, { useState, useMemo } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Filter,
  Calendar,
  Tag,
  ShoppingBag,
  Target,
  PieChart,
  History,
  TrendingUp,
  TrendingDown,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Receipt,
  PiggyBank,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ExpenseTransaction,
  IncomeTransaction,
  PlannedShoppingItem,
  SavingsGoal,
  Budget,
  ShoppingItemPriority,
} from '../../types';
import {
  formatPHP,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  SHOPPING_CATEGORIES,
  isSameMonth,
  isSameWeek,
} from '../../utils/moneyFormatters';
import { getFormattedDate } from '../../data/initialData';

// Modals
import { StartingBalanceModal } from './modals/StartingBalanceModal';
import { ExpenseModal } from './modals/ExpenseModal';
import { IncomeModal } from './modals/IncomeModal';
import { ShoppingItemModal } from './modals/ShoppingItemModal';
import { PurchaseConfirmModal } from './modals/PurchaseConfirmModal';
import { SavingsGoalModal } from './modals/SavingsGoalModal';
import { SavingsActivityModal } from './modals/SavingsActivityModal';
import { BudgetModal } from './modals/BudgetModal';

type MoneyTab = 'overview' | 'expenses' | 'income' | 'shopping' | 'savings' | 'budgets' | 'history';

export const MoneyView: React.FC = () => {
  const {
    financialSettings,
    availableBalance,
    totalIncome,
    totalExpenses,
    totalSaved,
    todayIncome,
    todayExpenses,
    thisMonthIncome,
    thisMonthExpenses,
    expenses,
    deleteExpense,
    incomes,
    deleteIncome,
    plannedShoppingItems,
    deletePlannedShoppingItem,
    markShoppingItemPurchased,
    savingsGoals,
    deleteSavingsGoal,
    savingsActivities,
    budgets,
    deleteBudget,
  } = useApp();

  const [activeTab, setActiveTab] = useState<MoneyTab>('overview');

  // Modals state
  const [isStartingBalanceOpen, setIsStartingBalanceOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseTransaction | null>(null);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<IncomeTransaction | null>(null);
  const [isShoppingModalOpen, setIsShoppingModalOpen] = useState(false);
  const [editingShoppingItem, setEditingShoppingItem] = useState<PlannedShoppingItem | null>(null);
  const [purchasingItem, setPurchasingItem] = useState<PlannedShoppingItem | null>(null);
  const [isSavingsGoalModalOpen, setIsSavingsGoalModalOpen] = useState(false);
  const [editingSavingsGoal, setEditingSavingsGoal] = useState<SavingsGoal | null>(null);
  const [savingsActivityGoal, setSavingsActivityGoal] = useState<SavingsGoal | null>(null);
  const [savingsActivityType, setSavingsActivityType] = useState<'contribution' | 'withdrawal'>('contribution');
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  // Filter states
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('all');
  const [expenseDateFilter, setExpenseDateFilter] = useState<string>('all');
  const [incomeCategoryFilter, setIncomeCategoryFilter] = useState('all');
  const [shoppingPriorityFilter, setShoppingPriorityFilter] = useState<string>('all');
  const [shoppingStatusFilter, setShoppingStatusFilter] = useState<string>('all');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('all');
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [overviewPeriod, setOverviewPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  const todayStr = useMemo(() => getFormattedDate(0), []);

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (expenseCategoryFilter !== 'all' && e.category !== expenseCategoryFilter) return false;
      if (expenseDateFilter === 'today' && e.date !== todayStr) return false;
      if (expenseDateFilter === 'this_month' && !isSameMonth(e.date, todayStr)) return false;
      return true;
    });
  }, [expenses, expenseCategoryFilter, expenseDateFilter, todayStr]);

  // Filtered Incomes
  const filteredIncomes = useMemo(() => {
    return incomes.filter((i) => {
      if (incomeCategoryFilter !== 'all' && i.category !== incomeCategoryFilter) return false;
      return true;
    });
  }, [incomes, incomeCategoryFilter]);

  // Filtered Shopping Items
  const filteredShoppingItems = useMemo(() => {
    return plannedShoppingItems.filter((item) => {
      if (shoppingPriorityFilter !== 'all' && item.priority !== shoppingPriorityFilter) return false;
      if (shoppingStatusFilter === 'not_purchased' && item.status !== 'not_purchased') return false;
      if (shoppingStatusFilter === 'purchased' && item.status !== 'purchased') return false;
      return true;
    });
  }, [plannedShoppingItems, shoppingPriorityFilter, shoppingStatusFilter]);

  // Shopping estimated totals
  const shoppingStats = useMemo(() => {
    const unpurchased = plannedShoppingItems.filter((i) => i.status === 'not_purchased');
    const totalEstimated = unpurchased.reduce((acc, i) => acc + i.estimatedPrice, 0);
    const highPriorityEstimated = unpurchased
      .filter((i) => i.priority === 'high')
      .reduce((acc, i) => acc + i.estimatedPrice, 0);
    return { totalEstimated, highPriorityEstimated, unpurchasedCount: unpurchased.length };
  }, [plannedShoppingItems]);

  // Unified Transaction History
  const unifiedHistory = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      amount: number;
      date: string;
      category: string;
      type: 'income' | 'expense' | 'savings_contribution' | 'savings_withdrawal';
      note?: string;
      originalItem: ExpenseTransaction | IncomeTransaction | any;
    }> = [];

    incomes.forEach((inc) => {
      list.push({
        id: inc.id,
        title: inc.description,
        amount: inc.amount,
        date: inc.date,
        category: inc.category,
        type: 'income',
        note: inc.note,
        originalItem: inc,
      });
    });

    expenses.forEach((exp) => {
      list.push({
        id: exp.id,
        title: exp.description,
        amount: exp.amount,
        date: exp.date,
        category: exp.category,
        type: 'expense',
        note: exp.note,
        originalItem: exp,
      });
    });

    savingsActivities.forEach((act) => {
      const goal = savingsGoals.find((g) => g.id === act.goalId);
      list.push({
        id: act.id,
        title: `${act.type === 'contribution' ? 'Saved for' : 'Withdrawn from'} ${goal?.name || 'Goal'}`,
        amount: act.amount,
        date: act.date,
        category: 'Savings',
        type: act.type === 'contribution' ? 'savings_contribution' : 'savings_withdrawal',
        note: act.note,
        originalItem: act,
      });
    });

    return list
      .filter((item) => {
        if (historyTypeFilter !== 'all') {
          if (historyTypeFilter === 'income' && item.type !== 'income') return false;
          if (historyTypeFilter === 'expense' && item.type !== 'expense') return false;
          if (historyTypeFilter === 'savings' && !item.type.startsWith('savings')) return false;
        }
        if (historySearchQuery.trim()) {
          const q = historySearchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchCat = item.category.toLowerCase().includes(q);
          const matchNote = item.note?.toLowerCase().includes(q);
          if (!matchTitle && !matchCat && !matchNote) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [incomes, expenses, savingsActivities, savingsGoals, historyTypeFilter, historySearchQuery]);

  // Spending Insights Calculations
  const insightsData = useMemo(() => {
    const monthExpenses = expenses.filter((e) => isSameMonth(e.date, todayStr));
    const catMap: Record<string, number> = {};
    monthExpenses.forEach((e) => {
      catMap[e.category] = (catMap[e.category] || 0) + e.amount;
    });

    let topCategory = '';
    let topCategoryAmount = 0;
    Object.entries(catMap).forEach(([cat, val]) => {
      if (val > topCategoryAmount) {
        topCategory = cat;
        topCategoryAmount = val;
      }
    });

    const netThisMonth = thisMonthIncome - thisMonthExpenses;
    const foodExpensesThisWeek = expenses
      .filter((e) => e.category === 'Food & Drinks' && isSameWeek(e.date, todayStr))
      .reduce((acc, e) => acc + e.amount, 0);

    return {
      topCategory,
      topCategoryAmount,
      topCategoryPercent:
        thisMonthExpenses > 0 ? Math.round((topCategoryAmount / thisMonthExpenses) * 100) : 0,
      netThisMonth,
      foodExpensesThisWeek,
      hasEnoughData: expenses.length > 0 || incomes.length > 0,
    };
  }, [expenses, incomes, thisMonthIncome, thisMonthExpenses, todayStr]);

  // Calculate budget spending
  const calculateBudgetSpending = (b: Budget) => {
    const matchingExpenses = expenses.filter((e) => {
      if (b.category && b.category !== 'all' && e.category !== b.category) {
        return false;
      }
      if (b.period === 'daily') {
        return e.date === todayStr;
      } else if (b.period === 'weekly') {
        return isSameWeek(e.date, todayStr);
      } else {
        return isSameMonth(e.date, todayStr);
      }
    });

    const spent = matchingExpenses.reduce((acc, e) => acc + e.amount, 0);
    const percent = b.amount > 0 ? (spent / b.amount) * 100 : 0;
    const remaining = b.amount - spent;
    return { spent, percent, remaining };
  };

  return (
    <div className="space-y-4 pb-6 pt-1 max-w-full overflow-hidden">
      {/* 1. Header Balance Card */}
      <section className="bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#7C8497] dark:text-[#AAB4C8] uppercase tracking-wider">
                Current Available Balance
              </span>
              <button
                type="button"
                onClick={() => setIsStartingBalanceOpen(true)}
                title="Edit Starting Balance"
                className="text-[11px] text-[#8297D8] hover:underline flex items-center gap-0.5"
              >
                <Edit2 className="w-3 h-3" />
                <span>Base: {formatPHP(financialSettings.startingBalance)}</span>
              </button>
            </div>
            <div
              className={`text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight ${
                availableBalance < 0
                  ? 'text-rose-500'
                  : 'text-[#20283A] dark:text-[#F4F6FC]'
              }`}
            >
              {formatPHP(availableBalance)}
            </div>
            <p className="text-[11px] text-[#7C8497] mt-0.5">
              Starting balance + recorded income - recorded expenses
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setEditingIncome(null);
                setIsIncomeModalOpen(true);
              }}
              className="px-3 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Add Income</span>
            </button>
            <button
              onClick={() => {
                setEditingExpense(null);
                setIsExpenseModalOpen(true);
              }}
              className="px-3 py-2 rounded-2xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </div>
        </div>

        {/* 3 Overview Quick Badges */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[10px] font-semibold text-[#7C8497] uppercase tracking-wide">
              Total Income
            </div>
            <div className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
              +{formatPHP(totalIncome)}
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[10px] font-semibold text-[#7C8497] uppercase tracking-wide">
              Total Expenses
            </div>
            <div className="text-xs sm:text-sm font-bold text-rose-500 mt-0.5 truncate">
              -{formatPHP(totalExpenses)}
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[10px] font-semibold text-[#7C8497] uppercase tracking-wide">
              Total in Savings
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#8297D8] mt-0.5 truncate">
              {formatPHP(totalSaved)}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sub-Navigation Tabs Bar */}
      <div
        data-no-page-swipe="true"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar select-none"
      >
        {(
          [
            { id: 'overview', label: 'Dashboard', icon: TrendingUp },
            { id: 'expenses', label: 'Expenses', icon: Tag },
            { id: 'income', label: 'Income', icon: ArrowDownLeft },
            { id: 'shopping', label: 'Shopping', icon: ShoppingBag },
            { id: 'savings', label: 'Savings', icon: Target },
            { id: 'budgets', label: 'Budgets', icon: PieChart },
            { id: 'history', label: 'History', icon: History },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-2xl font-medium shrink-0 flex items-center gap-1.5 transition-all min-h-[38px] ${
                isActive
                  ? 'bg-white dark:bg-[#202A3D] text-[#8297D8] font-bold shadow-xs border border-slate-200/80 dark:border-slate-800'
                  : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] dark:hover:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW / DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-4 animate-fade-in">
          {/* Summary Switcher */}
          <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Financial Overview
              </h2>
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setOverviewPeriod(period)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                      overviewPeriod === period
                        ? 'bg-white dark:bg-[#202A3D] text-[#8297D8] shadow-xs'
                        : 'text-[#7C8497] hover:text-[#20283A]'
                    }`}
                  >
                    {period === 'daily' ? 'Today' : period}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Earned vs Spent Box */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
                <div className="text-xs font-semibold text-[#7C8497] uppercase">
                  {overviewPeriod === 'daily' ? "Today's Activity" : overviewPeriod === 'weekly' ? 'This Week' : 'This Month'}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#7C8497]">Money Earned:</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    +{formatPHP(overviewPeriod === 'daily' ? todayIncome : thisMonthIncome)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#7C8497]">Money Spent:</span>
                  <span className="text-sm font-bold text-rose-500">
                    -{formatPHP(overviewPeriod === 'daily' ? todayExpenses : thisMonthExpenses)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
                    Net Financial Result:
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      (overviewPeriod === 'daily' ? todayIncome - todayExpenses : thisMonthIncome - thisMonthExpenses) >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-500'
                    }`}
                  >
                    {(overviewPeriod === 'daily' ? todayIncome - todayExpenses : thisMonthIncome - thisMonthExpenses) >= 0 ? '+' : ''}
                    {formatPHP(overviewPeriod === 'daily' ? todayIncome - todayExpenses : thisMonthIncome - thisMonthExpenses)}
                  </span>
                </div>
              </div>

              {/* Quick Actions & Budgets */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#7C8497] uppercase mb-2">
                    Quick Financial Actions
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setEditingExpense(null);
                        setIsExpenseModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-left hover:border-[#8297D8] transition-colors"
                    >
                      <div className="text-rose-500 font-bold text-xs">+ Expense</div>
                      <div className="text-[10px] text-[#7C8497]">Log a purchase</div>
                    </button>
                    <button
                      onClick={() => {
                        setEditingIncome(null);
                        setIsIncomeModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-left hover:border-emerald-500 transition-colors"
                    >
                      <div className="text-emerald-600 font-bold text-xs">+ Income</div>
                      <div className="text-[10px] text-[#7C8497]">Add earnings</div>
                    </button>
                    <button
                      onClick={() => {
                        setEditingShoppingItem(null);
                        setIsShoppingModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-left hover:border-violet-500 transition-colors"
                    >
                      <div className="text-violet-500 font-bold text-xs">+ Shopping</div>
                      <div className="text-[10px] text-[#7C8497]">Plan purchase</div>
                    </button>
                    <button
                      onClick={() => {
                        setEditingSavingsGoal(null);
                        setIsSavingsGoalModalOpen(true);
                      }}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-left hover:border-[#8297D8] transition-colors"
                    >
                      <div className="text-[#8297D8] font-bold text-xs">+ Savings Goal</div>
                      <div className="text-[10px] text-[#7C8497]">Set a target</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Spending Insights Banner */}
          {insightsData.hasEnoughData && (
            <div className="p-4 rounded-3xl bg-gradient-to-r from-[#EAF0FC] to-[#E9EAF8] dark:from-[#23314A] dark:to-[#262E44] border border-[#8297D8]/30 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#8297D8] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-xs space-y-1">
                <div className="font-bold text-[#20283A] dark:text-[#F4F6FC]">
                  Spending Observations
                </div>
                {insightsData.topCategory ? (
                  <p className="text-[#7C8497] dark:text-[#AAB4C8]">
                    Your highest spending category this month is{' '}
                    <strong className="text-[#20283A] dark:text-[#F4F6FC]">
                      {insightsData.topCategory}
                    </strong>{' '}
                    ({formatPHP(insightsData.topCategoryAmount)}, ~{insightsData.topCategoryPercent}% of monthly spending).
                  </p>
                ) : (
                  <p className="text-[#7C8497] dark:text-[#AAB4C8]">
                    Record your daily expenses to see smart category breakdowns and helpful trends.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Recent Activity Mini-List */}
          <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Recent Transactions
              </h3>
              <button
                onClick={() => setActiveTab('history')}
                className="text-xs font-semibold text-[#8297D8] hover:underline"
              >
                View all
              </button>
            </div>

            {unifiedHistory.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#7C8497]">
                No transactions recorded yet. Tap "Add Income" or "Record Expense" to begin.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {unifiedHistory.slice(0, 5).map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-[#7C8497] flex items-center gap-2 mt-0.5">
                        <span className="capitalize">{item.category}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                      </div>
                    </div>
                    <div
                      className={`text-xs font-bold shrink-0 ${
                        item.type === 'income' || item.type === 'savings_withdrawal'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-500'
                      }`}
                    >
                      {item.type === 'income' || item.type === 'savings_withdrawal' ? '+' : '-'}
                      {formatPHP(item.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DAILY EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Daily Expenses
              </h2>
              <p className="text-xs text-[#7C8497]">
                Record everything you spend to stay mindful and in control.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingExpense(null);
                setIsExpenseModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={expenseCategoryFilter}
              onChange={(e) => setExpenseCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC]"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={expenseDateFilter}
              onChange={(e) => setExpenseDateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC]"
            >
              <option value="all">All Dates</option>
              <option value="today">Today Only</option>
              <option value="this_month">This Month</option>
            </select>
          </div>

          {/* Expense List */}
          {filteredExpenses.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/70 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center mx-auto">
                <Tag className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No expenses recorded yet
              </h3>
              <p className="text-xs text-[#7C8497] max-w-xs mx-auto">
                Start by recording your first purchase, food, transportation, or bills.
              </p>
              <button
                onClick={() => {
                  setEditingExpense(null);
                  setIsExpenseModalOpen(true);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf]"
              >
                + Record First Expense
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                      {expense.description}
                    </div>
                    <div className="text-[11px] text-[#7C8497] flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-medium">
                        {expense.category}
                      </span>
                      <span>•</span>
                      <span>{expense.date}</span>
                      {expense.note && (
                        <>
                          <span>•</span>
                          <span className="italic truncate max-w-[150px]">{expense.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-rose-500">
                      -{formatPHP(expense.amount)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingExpense(expense);
                          setIsExpenseModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete expense "${expense.description}"?`)) {
                            deleteExpense(expense.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INCOME TRACKING */}
      {activeTab === 'income' && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Income & Earnings
              </h2>
              <p className="text-xs text-[#7C8497]">
                Track all incoming money from allowance, salary, gigs, or gifts.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingIncome(null);
                setIsIncomeModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Income</span>
            </button>
          </div>

          {/* Income List */}
          {filteredIncomes.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/70 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center mx-auto">
                <ArrowDownLeft className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No income recorded yet
              </h3>
              <p className="text-xs text-[#7C8497] max-w-xs mx-auto">
                Add an allowance, salary, freelance project, or gift to track your earnings.
              </p>
              <button
                onClick={() => {
                  setEditingIncome(null);
                  setIsIncomeModalOpen(true);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                + Add First Income
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredIncomes.map((inc) => (
                <div
                  key={inc.id}
                  className="bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                      {inc.description}
                    </div>
                    <div className="text-[11px] text-[#7C8497] flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-medium">
                        {inc.category}
                      </span>
                      <span>•</span>
                      <span>{inc.date}</span>
                      {inc.note && (
                        <>
                          <span>•</span>
                          <span className="italic truncate max-w-[150px]">{inc.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatPHP(inc.amount)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingIncome(inc);
                          setIsIncomeModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete income "${inc.description}"?`)) {
                            deleteIncome(inc.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SHOPPING & THINGS TO BUY */}
      {activeTab === 'shopping' && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Shopping & Things to Buy
              </h2>
              <p className="text-xs text-[#7C8497]">
                Plan upcoming purchases without affecting your current balance until purchased.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingShoppingItem(null);
                setIsShoppingModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Planned Item</span>
            </button>
          </div>

          {/* Planned cost summary box */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-semibold text-[#7C8497] uppercase">
                Estimated Planned Total
              </div>
              <div className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 truncate">
                {formatPHP(shoppingStats.totalEstimated)}
              </div>
              <div className="text-[10px] text-[#7C8497] mt-0.5">
                {shoppingStats.unpurchasedCount} items to buy
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-semibold text-rose-500 uppercase">
                High Priority Purchases
              </div>
              <div className="text-sm sm:text-base font-bold text-rose-500 mt-0.5 truncate">
                {formatPHP(shoppingStats.highPriorityEstimated)}
              </div>
              <div className="text-[10px] text-[#7C8497] mt-0.5">
                Immediate needs
              </div>
            </div>
          </div>

          {/* Shopping Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={shoppingStatusFilter}
              onChange={(e) => setShoppingStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC]"
            >
              <option value="all">All Statuses</option>
              <option value="not_purchased">Unpurchased</option>
              <option value="purchased">Purchased</option>
            </select>
            <select
              value={shoppingPriorityFilter}
              onChange={(e) => setShoppingPriorityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC]"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          {/* Shopping List */}
          {filteredShoppingItems.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/70 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-500 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Your shopping list is empty
              </h3>
              <p className="text-xs text-[#7C8497] max-w-xs mx-auto">
                Add things you need or want to purchase before spending money.
              </p>
              <button
                onClick={() => {
                  setEditingShoppingItem(null);
                  setIsShoppingModalOpen(true);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf]"
              >
                + Add First Planned Item
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredShoppingItems.map((item) => {
                const isPurchased = item.status === 'purchased';
                return (
                  <div
                    key={item.id}
                    className={`bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 border transition-all flex items-center justify-between gap-3 shadow-xs ${
                      isPurchased
                        ? 'opacity-70 border-slate-200 dark:border-slate-800'
                        : 'border-slate-200/70 dark:border-slate-800'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold truncate ${
                            isPurchased
                              ? 'line-through text-[#7C8497]'
                              : 'text-[#20283A] dark:text-[#F4F6FC]'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                            item.priority === 'high'
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                              : item.priority === 'medium'
                              ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {item.priority}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#7C8497] flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{item.category}</span>
                        {item.targetPurchaseDate && (
                          <>
                            <span>•</span>
                            <span>Target: {item.targetPurchaseDate}</span>
                          </>
                        )}
                        {item.note && (
                          <>
                            <span>•</span>
                            <span className="italic truncate max-w-[140px]">{item.note}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-[#20283A] dark:text-[#F4F6FC]">
                        {formatPHP(item.estimatedPrice)}
                      </span>

                      {!isPurchased ? (
                        <button
                          type="button"
                          onClick={() => setPurchasingItem(item)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 text-[11px] font-semibold transition-colors flex items-center gap-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Buy</span>
                        </button>
                      ) : (
                        <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-[#7C8497]">
                          Purchased
                        </span>
                      )}

                      <button
                        onClick={() => {
                          setEditingShoppingItem(item);
                          setIsShoppingModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${item.name}" from shopping list?`)) {
                            deletePlannedShoppingItem(item.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SAVINGS GOALS */}
      {activeTab === 'savings' && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Savings Goals
              </h2>
              <p className="text-xs text-[#7C8497]">
                Establish personal goals and deposit money safely over time.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingSavingsGoal(null);
                setIsSavingsGoalModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Goal</span>
            </button>
          </div>

          {/* Savings Goals Grid */}
          {savingsGoals.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/70 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center mx-auto">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Create your first savings goal
              </h3>
              <p className="text-xs text-[#7C8497] max-w-xs mx-auto">
                Save for a new device, emergency fund, school supplies, or a trip.
              </p>
              <button
                onClick={() => {
                  setEditingSavingsGoal(null);
                  setIsSavingsGoalModalOpen(true);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf]"
              >
                + Create Savings Goal
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {savingsGoals.map((goal) => {
                const percent =
                  goal.targetAmount > 0
                    ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                    : 0;
                const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
                const isComplete = goal.savedAmount >= goal.targetAmount;

                return (
                  <div
                    key={goal.id}
                    className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                          {goal.name}
                        </div>
                        {goal.description && (
                          <div className="text-[11px] text-[#7C8497] mt-0.5 line-clamp-1">
                            {goal.description}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingSavingsGoal(goal);
                            setIsSavingsGoalModalOpen(true);
                          }}
                          className="p-1 rounded-lg text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete savings goal "${goal.name}"?`)) {
                              deleteSavingsGoal(goal.id);
                            }
                          }}
                          className="p-1 rounded-lg text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress details */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {formatPHP(goal.savedAmount)}
                        </span>
                        <span className="text-[#7C8497]">
                          Goal: {formatPHP(goal.targetAmount)} ({percent}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isComplete ? 'bg-emerald-500' : 'bg-[#8297D8]'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#7C8497] mt-1">
                        <span>{isComplete ? 'Goal Achieved! 🎉' : `Remaining: ${formatPHP(remaining)}`}</span>
                        {goal.targetDate && <span>Due: {goal.targetDate}</span>}
                      </div>
                    </div>

                    {/* Actions: Deposit & Withdraw */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setSavingsActivityGoal(goal);
                          setSavingsActivityType('contribution');
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] hover:bg-[#8297D8] hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>Deposit</span>
                      </button>
                      <button
                        type="button"
                        disabled={goal.savedAmount <= 0}
                        onClick={() => {
                          setSavingsActivityGoal(goal);
                          setSavingsActivityType('withdrawal');
                        }}
                        className="flex-1 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#7C8497] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold transition-colors flex items-center justify-center gap-1 disabled:opacity-40"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Withdraw</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: BUDGET MANAGEMENT */}
      {activeTab === 'budgets' && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Budget Management
              </h2>
              <p className="text-xs text-[#7C8497]">
                Set spending limits to guide your decisions and avoid surprises.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingBudget(null);
                setIsBudgetModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-2xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Create Budget</span>
            </button>
          </div>

          {budgets.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/70 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center mx-auto">
                <PieChart className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No budgets created yet
              </h3>
              <p className="text-xs text-[#7C8497] max-w-xs mx-auto">
                Establish spending limits for food, shopping, or your overall monthly spending.
              </p>
              <button
                onClick={() => {
                  setEditingBudget(null);
                  setIsBudgetModalOpen(true);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf]"
              >
                + Create First Budget
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {budgets.map((b) => {
                const { spent, percent, remaining } = calculateBudgetSpending(b);
                const isApproaching = percent >= 80 && percent < 100;
                const isReached = percent >= 100 && percent <= 100;
                const isExceeded = percent > 100;

                return (
                  <div
                    key={b.id}
                    className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                          {b.name}
                        </div>
                        <div className="text-[11px] text-[#7C8497] capitalize mt-0.5">
                          {b.period} Budget • {b.category === 'all' ? 'All Expenses' : b.category}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingBudget(b);
                            setIsBudgetModalOpen(true);
                          }}
                          className="p-1 rounded-lg text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete budget "${b.name}"?`)) {
                              deleteBudget(b.id);
                            }
                          }}
                          className="p-1 rounded-lg text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar & Amounts */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-[#20283A] dark:text-[#F4F6FC]">
                          Spent: {formatPHP(spent)}
                        </span>
                        <span className="text-[#7C8497]">
                          Limit: {formatPHP(b.amount)} ({Math.round(percent)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isExceeded
                              ? 'bg-rose-500'
                              : isApproaching || isReached
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, percent)}%` }}
                        />
                      </div>
                    </div>

                    {/* Gentle Warning / Status Badge */}
                    <div className="pt-1">
                      {isExceeded ? (
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-500">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Exceeded limit by {formatPHP(Math.abs(remaining))}</span>
                        </div>
                      ) : isReached ? (
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Budget limit reached (₱0.00 left)</span>
                        </div>
                      ) : isApproaching ? (
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600">
                          <Info className="w-3.5 h-3.5" />
                          <span>Approaching limit ({formatPHP(remaining)} remaining)</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Within budget ({formatPHP(remaining)} remaining)</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: TRANSACTION HISTORY & REPORTS */}
      {activeTab === 'history' && (
        <div className="space-y-4 animate-fade-in">
          <div>
            <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              Transaction History & Reports
            </h2>
            <p className="text-xs text-[#7C8497]">
              Complete log of all income, expenses, and savings activities.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7C8497]" />
              <input
                type="text"
                value={historySearchQuery}
                onChange={(e) => setHistorySearchQuery(e.target.value)}
                placeholder="Search transactions..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC]"
              />
            </div>
            <select
              value={historyTypeFilter}
              onChange={(e) => setHistoryTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC]"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
              <option value="savings">Savings Only</option>
            </select>
          </div>

          {/* History List */}
          {unifiedHistory.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/70 dark:border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-[#7C8497] flex items-center justify-center mx-auto">
                <History className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No matching transactions
              </h3>
              <p className="text-xs text-[#7C8497]">
                Try adjusting your search or filters.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {unifiedHistory.map((item) => {
                const isIncoming = item.type === 'income' || item.type === 'savings_withdrawal';

                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#7C8497] flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase ${
                            item.type === 'income'
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40'
                              : item.type === 'expense'
                              ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/40'
                              : 'bg-indigo-50 text-indigo-500 dark:bg-indigo-950/40'
                          }`}
                        >
                          {item.type.replace('_', ' ')}
                        </span>
                        <span>•</span>
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                        {item.note && (
                          <>
                            <span>•</span>
                            <span className="italic truncate max-w-[120px]">{item.note}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          isIncoming ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                        }`}
                      >
                        {isIncoming ? '+' : '-'}
                        {formatPHP(item.amount)}
                      </span>

                      {/* Edit/Delete if expense or income */}
                      {item.type === 'expense' && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingExpense(item.originalItem);
                              setIsExpenseModalOpen(true);
                            }}
                            className="p-1 rounded-lg text-[#7C8497] hover:bg-slate-100"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete expense "${item.title}"?`)) {
                                deleteExpense(item.id);
                              }
                            }}
                            className="p-1 rounded-lg text-rose-400 hover:bg-rose-50"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {item.type === 'income' && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingIncome(item.originalItem);
                              setIsIncomeModalOpen(true);
                            }}
                            className="p-1 rounded-lg text-[#7C8497] hover:bg-slate-100"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete income "${item.title}"?`)) {
                                deleteIncome(item.id);
                              }
                            }}
                            className="p-1 rounded-lg text-rose-400 hover:bg-rose-50"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      <StartingBalanceModal
        isOpen={isStartingBalanceOpen}
        onClose={() => setIsStartingBalanceOpen(false)}
      />

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        editingExpense={editingExpense}
      />

      <IncomeModal
        isOpen={isIncomeModalOpen}
        onClose={() => {
          setIsIncomeModalOpen(false);
          setEditingIncome(null);
        }}
        editingIncome={editingIncome}
      />

      <ShoppingItemModal
        isOpen={isShoppingModalOpen}
        onClose={() => {
          setIsShoppingModalOpen(false);
          setEditingShoppingItem(null);
        }}
        editingItem={editingShoppingItem}
      />

      <PurchaseConfirmModal
        item={purchasingItem}
        isOpen={Boolean(purchasingItem)}
        onClose={() => setPurchasingItem(null)}
        onConfirm={(recordAsExpense, actualAmt) => {
          if (purchasingItem) {
            markShoppingItemPurchased(purchasingItem.id, recordAsExpense, actualAmt);
          }
        }}
      />

      <SavingsGoalModal
        isOpen={isSavingsGoalModalOpen}
        onClose={() => {
          setIsSavingsGoalModalOpen(false);
          setEditingSavingsGoal(null);
        }}
        editingGoal={editingSavingsGoal}
      />

      <SavingsActivityModal
        goal={savingsActivityGoal}
        isOpen={Boolean(savingsActivityGoal)}
        onClose={() => setSavingsActivityGoal(null)}
        defaultType={savingsActivityType}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => {
          setIsBudgetModalOpen(false);
          setEditingBudget(null);
        }}
        editingBudget={editingBudget}
      />
    </div>
  );
};

