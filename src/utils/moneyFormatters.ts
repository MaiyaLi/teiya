/**
 * Money Tracker Formatting & Helper Utilities
 * Currency: Philippine Peso (PHP / ₱)
 */

export const formatPHP = (amount: number): string => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₱0.00';
  }
  const isNegative = amount < 0;
  const absVal = Math.abs(amount);
  const formatted = absVal.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return isNegative ? `-₱${formatted}` : `₱${formatted}`;
};

export const EXPENSE_CATEGORIES = [
  'Food & Drinks',
  'Transportation',
  'School',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health & Care',
  'Others',
] as const;

export const INCOME_CATEGORIES = [
  'Allowance',
  'Salary',
  'Freelance Work',
  'Business',
  'Gifts',
  'Other Income',
] as const;

export const SHOPPING_CATEGORIES = [
  'Personal',
  'School',
  'Gadgets',
  'Clothing',
  'Home',
  'Groceries',
  'Gift',
  'Other',
] as const;

/**
 * Checks if a date string (YYYY-MM-DD) falls in the same calendar month as reference
 */
export const isSameMonth = (dateStr: string, referenceMonthDateStr?: string): boolean => {
  if (!dateStr) return false;
  const ref = referenceMonthDateStr || new Date().toISOString().split('T')[0];
  return dateStr.slice(0, 7) === ref.slice(0, 7);
};

/**
 * Checks if a date string falls in the same Monday-Sunday week as reference
 */
export const isSameWeek = (dateStr: string, referenceDateStr?: string): boolean => {
  if (!dateStr) return false;
  const ref = referenceDateStr ? new Date(referenceDateStr + 'T12:00:00') : new Date();
  const d = new Date(dateStr + 'T12:00:00');

  // Find Monday of the week for reference
  const refDay = ref.getDay();
  const diffToMon = refDay === 0 ? -6 : 1 - refDay;
  const refMon = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() + diffToMon);
  refMon.setHours(0, 0, 0, 0);

  const refSun = new Date(refMon);
  refSun.setDate(refMon.getDate() + 6);
  refSun.setHours(23, 59, 59, 999);

  return d >= refMon && d <= refSun;
};

