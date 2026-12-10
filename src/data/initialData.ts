import { Task, Habit, InboxItem, Note, ShoppingList, PersonalChecklist, SavedLink, Reminder, DailyReflection, UserProfile } from '../types';
import defaultAvatar from '../assets/images/teiya_companion_avatar_1793369353974.jpg';

// Helper to format date offset from reference (defaulting to today: 2026-10-30 or local system date)
export const getFormattedDate = (offsetDays: number = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const initialProfile: UserProfile = {
  name: 'Altair',
  email: 'user@example.com',
  avatar: defaultAvatar,
  greetingNote: 'A little care in every day.',
  theme: 'light',
  notificationsEnabled: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
};

export const getInitialTasks = (): Task[] => {
  const today = getFormattedDate(0);
  const yesterday = getFormattedDate(-1);
  const tomorrow = getFormattedDate(1);
  const nextWeek = getFormattedDate(5);

  return [
    {
      id: 'task-1',
      title: 'Review weekly project milestones with team',
      description: 'Check deliverables and confirm quiet time for uninterrupted coding tomorrow.',
      category: 'Work',
      priority: 'high',
      startDate: today,
      dueDate: today,
      dueTime: '10:30',
      completed: false,
      createdAt: yesterday,
      updatedAt: yesterday,
      recurrence: 'none',
      isSample: true,
    },
    {
      id: 'task-2',
      title: 'Water the balcony ferns and herbs',
      description: 'Check soil moisture first. Add a little plant nutrient to the monstera.',
      category: 'Personal',
      priority: 'medium',
      startDate: today,
      dueDate: today,
      dueTime: '16:00',
      completed: true,
      completedAt: `${today}T08:15:00Z`,
      createdAt: yesterday,
      updatedAt: today,
      recurrence: 'daily',
      isSample: true,
    },
    {
      id: 'task-3',
      title: 'Submit quarterly healthcare reimbursement receipts',
      description: 'Scan receipts from dental checkup and upload to patient portal.',
      category: 'Finance',
      priority: 'high',
      startDate: yesterday,
      dueDate: yesterday, // Overdue example
      dueTime: '17:00',
      completed: false,
      createdAt: getFormattedDate(-3),
      updatedAt: yesterday,
      recurrence: 'none',
      isSample: true,
    },
    {
      id: 'task-4',
      title: 'Read chapter 4 of "The Architecture of Everyday Life"',
      description: 'Take quiet handwritten notes in the linen journal.',
      category: 'Personal',
      priority: 'low',
      startDate: today,
      dueDate: today,
      dueTime: '20:30',
      completed: false,
      createdAt: today,
      updatedAt: today,
      recurrence: 'none',
      isSample: true,
    },
    {
      id: 'task-5',
      title: 'Prep gentle dinner: roasted butternut squash & quinoa',
      description: 'Preheat oven to 200°C, chop rosemary and olive oil drizzle.',
      category: 'Health',
      priority: 'medium',
      startDate: today,
      dueDate: today,
      dueTime: '18:30',
      completed: false,
      createdAt: today,
      updatedAt: today,
      recurrence: 'none',
      isSample: true,
    },
    {
      id: 'task-6',
      title: 'Refill monthly pantry staples',
      description: 'Matcha powder, rolled oats, lavender tea, cold-pressed olive oil.',
      category: 'Shopping',
      priority: 'low',
      startDate: tomorrow,
      dueDate: tomorrow,
      dueTime: '14:00',
      completed: false,
      createdAt: today,
      updatedAt: today,
      recurrence: 'weekly',
      isSample: true,
    },
    {
      id: 'task-7',
      title: 'Design system review for Teiya mobile UI',
      description: 'Verify 44px touch targets and light/dark theme contrast consistency.',
      category: 'Work',
      priority: 'high',
      startDate: tomorrow,
      dueDate: nextWeek,
      dueTime: '11:00',
      completed: false,
      createdAt: today,
      updatedAt: today,
      recurrence: 'none',
      isSample: true,
    },
  ];
};

export const getInitialHabits = (): Habit[] => {
  const today = getFormattedDate(0);
  const d1 = getFormattedDate(-1);
  const d2 = getFormattedDate(-2);
  const d3 = getFormattedDate(-3);
  const d4 = getFormattedDate(-4);
  const d5 = getFormattedDate(-5);

  return [
    {
      id: 'habit-1',
      name: 'Morning Hydration',
      description: 'Drink a glass of warm water with lemon upon waking up.',
      icon: 'droplets',
      category: 'Health',
      frequency: 'daily',
      target: { value: 1, unit: 'glass' },
      preferredTime: '07:30',
      startDate: getFormattedDate(-20),
      completions: {
        [today]: true,
        [d1]: true,
        [d2]: true,
        [d3]: true,
        [d4]: false,
        [d5]: true,
      },
      currentStreak: 4,
      bestStreak: 12,
      isSample: true,
    },
    {
      id: 'habit-2',
      name: '20-Minute Mindful Walk',
      description: 'Leave the phone on silent and step outside for fresh air and daylight.',
      icon: 'footprints',
      category: 'Health',
      frequency: 'daily',
      target: { value: 20, unit: 'minutes' },
      preferredTime: '12:30',
      startDate: getFormattedDate(-30),
      completions: {
        [today]: false,
        [d1]: true,
        [d2]: true,
        [d3]: true,
        [d4]: true,
        [d5]: true,
      },
      currentStreak: 5,
      bestStreak: 18,
      isSample: true,
    },
    {
      id: 'habit-3',
      name: 'Focused Reading',
      description: 'Read a book without notifications or multitasking.',
      icon: 'book-open',
      category: 'Personal',
      frequency: 'daily',
      target: { value: 25, unit: 'minutes' },
      preferredTime: '21:00',
      startDate: getFormattedDate(-15),
      completions: {
        [today]: false,
        [d1]: false,
        [d2]: true,
        [d3]: true,
        [d4]: true,
        [d5]: true,
      },
      currentStreak: 0,
      bestStreak: 9,
      isSample: true,
    },
    {
      id: 'habit-4',
      name: 'Evening Workspace Reset',
      description: 'Tidy the desk surface, put pens away, close unneeded browser tabs.',
      icon: 'sparkles',
      category: 'Work',
      frequency: 'weekdays',
      target: { value: 5, unit: 'minutes' },
      preferredTime: '18:00',
      startDate: getFormattedDate(-14),
      completions: {
        [d1]: true,
        [d2]: true,
        [d3]: true,
        [d4]: true,
        [d5]: false,
      },
      currentStreak: 4,
      bestStreak: 10,
      isSample: true,
    },
  ];
};

export const getInitialInbox = (): InboxItem[] => {
  const today = getFormattedDate(0);
  const yesterday = getFormattedDate(-1);

  return [
    {
      id: 'inbox-1',
      content: 'Look up natural cedar shoe trees for winter boots',
      typeHint: 'shopping',
      processed: false,
      archived: false,
      createdAt: `${today}T08:40:00Z`,
      isSample: true,
    },
    {
      id: 'inbox-2',
      content: 'Gentle reminder: dental clean-up appointment next Tuesday at 3 PM',
      typeHint: 'reminder',
      processed: false,
      archived: false,
      createdAt: `${today}T09:12:00Z`,
      isSample: true,
    },
    {
      id: 'inbox-3',
      content: 'Article idea: Why progressive pacing reduces burnout in solo engineering',
      typeHint: 'idea',
      processed: false,
      archived: false,
      createdAt: `${yesterday}T15:20:00Z`,
      isSample: true,
    },
    {
      id: 'inbox-4',
      content: 'Bookmark: https://developer.android.com/topic/architecture (Offline-first guidelines)',
      typeHint: 'link',
      processed: true,
      archived: false,
      createdAt: `${yesterday}T11:00:00Z`,
      isSample: true,
    },
  ];
};

export const getInitialNotes = (): Note[] => {
  const today = getFormattedDate(0);
  const yesterday = getFormattedDate(-1);

  return [
    {
      id: 'note-1',
      title: 'Teiya Companion Philosophy',
      content: `A thoughtful companion is gentle, calm, caring, independent, responsible, respectful, and dependable.
      
Principles to remember:
1. Simplicity over unnecessary complexity.
2. Progress over perfection.
3. Encouragement instead of pressure.
4. Organization without overwhelming the user.
5. Personal information remains private on-device.
6. Essential features work offline.`,
      category: 'Personal',
      pinned: true,
      archived: false,
      createdAt: `${yesterday}T10:00:00Z`,
      updatedAt: `${today}T07:30:00Z`,
      isSample: true,
    },
    {
      id: 'note-2',
      title: 'Weekly Meal Inspiration',
      content: `- Warm quinoa bowl with steamed edamame, roasted sweet potato, and sesame miso dressing
- Sourdough toast with creamy ricotta, sliced figs, and wild honey
- Hearty lentil soup with carrots, celery, and toasted cumin`,
      category: 'Health',
      pinned: false,
      archived: false,
      createdAt: `${yesterday}T14:10:00Z`,
      updatedAt: `${yesterday}T14:10:00Z`,
      isSample: true,
    },
    {
      id: 'note-3',
      title: 'Bicycle Maintenance Log',
      content: `Tire pressure: 55 PSI front, 60 PSI rear.
Chain cleaned and dry-lubed last Sunday.
Brake pads checked: good condition for the coming season.`,
      category: 'Personal',
      pinned: false,
      archived: false,
      createdAt: `${getFormattedDate(-5)}T16:00:00Z`,
      updatedAt: `${getFormattedDate(-5)}T16:00:00Z`,
      isSample: true,
    },
  ];
};

export const getInitialShoppingLists = (): ShoppingList[] => {
  return [
    {
      id: 'shop-1',
      name: 'Weekly Farmers Market & Groceries',
      icon: 'shopping-bag',
      createdAt: getFormattedDate(-2),
      isSample: true,
      items: [
        { id: 'item-1', name: 'Fresh organic spinach', quantity: '2 bunches', completed: false, category: 'Produce' },
        { id: 'item-2', name: 'Oat milk (unsweetened)', quantity: '2 cartons', completed: false, category: 'Dairy/Alt' },
        { id: 'item-3', name: 'Sourdough loaf', quantity: '1 fresh loaf', completed: true, category: 'Bakery' },
        { id: 'item-4', name: 'Lemons', quantity: '5 pcs', completed: true, category: 'Produce' },
        { id: 'item-5', name: 'Loose-leaf chamomile tea', quantity: '1 pouch', completed: false, category: 'Pantry' },
      ],
    },
    {
      id: 'shop-2',
      name: 'Quiet Home Sanctuary',
      icon: 'home',
      createdAt: getFormattedDate(-4),
      isSample: true,
      items: [
        { id: 'item-6', name: 'Linen pillowcases (sage green)', quantity: '2', completed: false, category: 'Bedroom' },
        { id: 'item-7', name: 'Soy wax lavender candle', quantity: '1', completed: false, category: 'Aromatherapy' },
        { id: 'item-8', name: 'Ceramic water carafe', quantity: '1', completed: true, category: 'Kitchen' },
      ],
    },
  ];
};

export const getInitialChecklists = (): PersonalChecklist[] => {
  return [
    {
      id: 'check-1',
      title: 'Weekend Reset & Sanctuary Care',
      description: 'A gentle rhythm for refreshing the living space without exhaustion.',
      category: 'Personal',
      icon: 'home',
      isTemplate: true,
      createdAt: getFormattedDate(-10),
      isSample: true,
      items: [
        { id: 'ci-1', text: 'Open all windows for 20 minutes of fresh cross-breeze', done: true },
        { id: 'ci-2', text: 'Strip bed linens and wash with lavender essential oil', done: true },
        { id: 'ci-3', text: 'Wipe kitchen surfaces and organize the tea shelf', done: false },
        { id: 'ci-4', text: 'Take recycling and compost down', done: false },
        { id: 'ci-5', text: 'Water houseplants and prune dry leaves', done: false },
      ],
    },
    {
      id: 'check-2',
      title: 'Thoughtful Weekend Travel Packing',
      description: 'Lightweight, essential packing template for 2-3 day getaways.',
      category: 'Travel',
      icon: 'briefcase',
      isTemplate: true,
      createdAt: getFormattedDate(-12),
      isSample: true,
      items: [
        { id: 'ci-6', text: 'Identification, train tickets, and payment card', done: true },
        { id: 'ci-7', text: 'Portable charger and multi-device USB-C cable', done: true },
        { id: 'ci-8', text: 'Comfortable walking shoes & weather-appropriate jacket', done: false },
        { id: 'ci-9', text: 'Paperback book, journal, and favorite pen', done: false },
        { id: 'ci-10', text: 'Reusable insulated water flask', done: false },
      ],
    },
  ];
};

export const getInitialLinks = (): SavedLink[] => {
  return [
    {
      id: 'link-1',
      title: 'Android Architecture: Offline-first Guide',
      url: 'https://developer.android.com/topic/architecture/data-layer/offline-first',
      description: 'Official Android guide on Room database persistence and WorkManager sync patterns.',
      category: 'Work',
      createdAt: getFormattedDate(-2),
      isSample: true,
    },
    {
      id: 'link-2',
      title: 'Seasonal Herbal Tea Recipes & Blends',
      url: 'https://tea-herbal-botany.org/autumn-infusions',
      description: 'Gentle evening infusions with chamomile, lemon balm, and lavender.',
      category: 'Health',
      createdAt: getFormattedDate(-4),
      isSample: true,
    },
    {
      id: 'link-3',
      title: 'Minimalist Typography & Readability in Mobile UIs',
      url: 'https://practicaltypography.com/mobile-guidelines',
      description: 'Key principles for optical sizing, touch target spacing, and legible contrasts.',
      category: 'Design',
      createdAt: getFormattedDate(-6),
      isSample: true,
    },
  ];
};

export const getInitialReminders = (): Reminder[] => {
  const today = getFormattedDate(0);
  const tomorrow = getFormattedDate(1);

  return [
    {
      id: 'rem-1',
      title: 'Stand up, gently stretch spine and shoulders',
      type: 'personal',
      date: today,
      time: '11:30',
      repeating: 'daily',
      completed: false,
      isSample: true,
    },
    {
      id: 'rem-2',
      title: 'Prepare project milestones presentation',
      type: 'task',
      date: today,
      time: '10:00',
      repeating: 'none',
      completed: false,
      relatedItemId: 'task-1',
      isSample: true,
    },
    {
      id: 'rem-3',
      title: 'Evening quiet hour - dim lights and unplug',
      type: 'habit',
      date: today,
      time: '21:30',
      repeating: 'daily',
      completed: false,
      isSample: true,
    },
    {
      id: 'rem-4',
      title: 'Call parents for a gentle weekend catch-up',
      type: 'personal',
      date: tomorrow,
      time: '15:00',
      repeating: 'weekly',
      completed: false,
      isSample: true,
    },
  ];
};

export const getInitialReflections = (): DailyReflection[] => {
  const yesterday = getFormattedDate(-1);
  return [
    {
      id: 'ref-1',
      date: yesterday,
      completedTasksCount: 4,
      habitCount: 3,
      calmMoment: 'Sitting on the porch with a cup of warm tea while watching rain on the leaves.',
      tomorrowFocus: 'Keep a calm pace during team review and make time for fresh air.',
      notes: 'Realized that when I slow down by 10%, everything actually gets done with far less friction.',
      completedAt: `${yesterday}T21:45:00Z`,
    },
  ];
};
