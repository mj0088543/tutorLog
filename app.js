// ==================== DOM ELEMENTS ====================
const loginPage = document.getElementById('loginPage');
const registerPage = document.getElementById('registerPage');
const dashboardPage = document.getElementById('dashboardPage');
const lessonsPage = document.getElementById('lessonsPage');
const lessonPage = document.getElementById('lessonPage');
const subscriptionPage = document.getElementById('subscriptionPage');
const profilePage = document.getElementById('profilePage');

const topNav = document.getElementById('topNav');
const logoutButton = document.getElementById('logoutButton');
const profileButton = document.getElementById('profileButton');
const notificationBar = document.getElementById('notificationBar');

// Forms
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const profileForm = document.getElementById('profileForm');

// Inputs
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const registerNameInput = document.getElementById('registerNameInput');
const registerEmailInput = document.getElementById('registerEmailInput');
const registerPasswordInput = document.getElementById('registerPasswordInput');
const registerConfirmInput = document.getElementById('registerConfirmInput');
const registerPlanSelect = document.getElementById('registerPlanSelect');
const showRegisterButton = document.getElementById('showRegisterButton');
const cancelRegisterButton = document.getElementById('cancelRegisterButton');
const lessonFavoriteButton = document.getElementById('lessonFavoriteButton');
const favoriteLessonsList = document.getElementById('favoriteLessonsList');
const forgotPage = document.getElementById('forgotPage');
const forgotForm = document.getElementById('forgotForm');
const forgotEmailInput = document.getElementById('forgotEmailInput');
const showForgotButton = document.getElementById('showForgotButton');
const backToLoginButton = document.getElementById('backToLoginButton');

// Dashboard
const userNameDisplay = document.getElementById('userNameDisplay');
const completedLessonsDisplay = document.getElementById('completedLessonsDisplay');
const learningHoursDisplay = document.getElementById('learningHoursDisplay');
const streakDisplay = document.getElementById('streakDisplay');
const dashboardPlanText = document.getElementById('dashboardPlanText');
const nextLessonTitle = document.getElementById('nextLessonTitle');
const nextLessonText = document.getElementById('nextLessonText');
const activityList = document.getElementById('activityList');
const recommendedLessons = document.getElementById('recommendedLessons');
const continueLessonButton = document.getElementById('continueLessonButton');

// Lessons
const searchLessons = document.getElementById('searchLessons');
const categoryFilter = document.getElementById('categoryFilter');
const difficultyFilter = document.getElementById('difficultyFilter');
const lessonsGrid = document.getElementById('lessonsGrid');

// Lesson Detail
const backFromLessonButton = document.getElementById('backFromLessonButton');
const videoContainer = document.getElementById('videoContainer');
const lessonTitle = document.getElementById('lessonTitle');
const lessonDuration = document.getElementById('lessonDuration');
const lessonLevel = document.getElementById('lessonLevel');
const lessonInstructor = document.getElementById('lessonInstructor');
const lessonDescription = document.getElementById('lessonDescription');
const completeLessonButton = document.getElementById('completeLessonButton');
const downloadResourcesButton = document.getElementById('downloadResourcesButton');

// Subscription
async function persistCurrentUserData() {
  if (!currentUser || !registeredUsers[currentUser.email]) return;
  saveUsersToLocalStorage();
  await saveUserToCloud(currentUser.email, registeredUsers[currentUser.email]);
}

async function handlePlanChange(plan) {
  if (!currentUser) {
    showNotification('Please login to change plans');
    return;
  }

  const user = getCurrentUserData();
  if (!user) return;
  normalizeSubscription(user);

  const currentPlan = user.subscription.plan;
  if (plan === currentPlan) {
    showNotification(`You are already on the ${plan} plan`);
    return;
  }

  const now = new Date();
  const amount = PLAN_PRICES[plan] || 0;
  const paidPlan = amount > 0;
  if (paidPlan) {
    const paymentDetails = await processFakePayment(plan, amount);
    if (!paymentDetails) {
      showNotification('Plan change cancelled.');
      return;
    }
  } else {
    const confirmSwitch = confirm('Switch to Free plan? Your recurring paid billing will stop.');
    if (!confirmSwitch) return;
  }
  const nextDate = paidPlan ? addDays(now, BILLING_CYCLE_DAYS) : null;
  const isUpgrade = (PLAN_ORDER[plan] || 0) > (PLAN_ORDER[currentPlan] || 0);
  const paymentEvent = {
    date: now.toISOString(),
    amount,
    status: paidPlan ? (isUpgrade ? 'paid-upgrade' : 'paid-change') : 'switch',
    reference: `SUB-${Date.now()}`
  };

  user.subscription = {
    ...user.subscription,
    plan,
    status: 'active',
    billingCycle: paidPlan ? 'monthly' : 'none',
    nextBillingDate: nextDate,
    amount,
    currency: 'NGN',
    autoRenew: paidPlan,
    cancelledAt: null,
    paymentHistory: [...(user.subscription.paymentHistory || []), paymentEvent].slice(-12)
  };

  user.plan = plan;
  userStats.activePlan = plan;

  await persistCurrentUserData();
  updateDashboard();
  renderSubscriptionSection();
  showNotification(
    paidPlan
      ? `Plan changed to ${plan}. Next billing: ${formatDate(nextDate)} (${formatNaira(amount)}).`
      : 'Switched to Free plan successfully.'
  );
}

async function handleManageBilling() {
  if (!currentUser) return;
  const user = getCurrentUserData();
  if (!user) return;
  normalizeSubscription(user);

  const subscription = user.subscription;
  if (subscription.plan === 'Free') {
    showNotification('Free plan has no recurring billing. Choose a paid plan to activate billing.');
    return;
  }

  if (subscription.status === 'cancelled' || subscription.autoRenew === false) {
    subscription.status = 'active';
    subscription.autoRenew = true;
    subscription.cancelledAt = null;
    if (!subscription.nextBillingDate) {
      subscription.nextBillingDate = addDays(new Date(), BILLING_CYCLE_DAYS);
    }
    await persistCurrentUserData();
    renderSubscriptionSection();
    showNotification('Auto-renew has been reactivated.');
    return;
  }

  const proceed = confirm(
    `Cancel auto-renew for ${subscription.plan} plan? Your access remains active until ${formatDate(subscription.nextBillingDate)}.`
  );
  if (!proceed) return;

  subscription.status = 'cancelled';
  subscription.autoRenew = false;
  subscription.cancelledAt = new Date().toISOString();
  await persistCurrentUserData();
  renderSubscriptionSection();
  showNotification(`Auto-renew cancelled. Access remains active until ${formatDate(subscription.nextBillingDate)}.`);
}
const planButtons = Array.from(document.querySelectorAll('[data-plan]'));
const currentSubscriptionDisplay = document.getElementById('currentSubscriptionDisplay');
const subscriptionNotice = document.getElementById('subscriptionNotice');
const nextBillingDate = document.getElementById('nextBillingDate');
const manageBillingButton = document.getElementById('manageBillingButton');

// Profile
const backFromProfileButton = document.getElementById('backFromProfileButton');
const profileAvatar = document.getElementById('profileAvatar');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profilePlan = document.getElementById('profilePlan');
const profileNameInput = document.getElementById('profileNameInput');
const profilePhoneInput = document.getElementById('profilePhoneInput');
const profileBioInput = document.getElementById('profileBioInput');

// ==================== STATE ====================
let currentUser = null;
let currentLessonId = null;
let userStats = {
  completedLessons: 0,
  learningHours: 0,
  currentStreak: 0,
  activePlan: 'Standard'
};

const firebaseConfig = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_FIREBASE_PROJECT.firebaseapp.com',
  databaseURL: 'https://YOUR_FIREBASE_PROJECT.firebaseio.com',
  projectId: 'YOUR_FIREBASE_PROJECT',
  storageBucket: 'YOUR_FIREBASE_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID'
};

let firebaseDb = null;

const registeredUsers = {};
const PLAN_PRICES = {
  Free: 0,
  Standard: 15000,
  Premium: 30000
};
const PLAN_ORDER = {
  Free: 0,
  Standard: 1,
  Premium: 2
};
const CATEGORY_PLAN_ACCESS = {
  languages: 'Free',
  'nigerian-studies': 'Free',
  programming: 'Standard',
  business: 'Standard',
  design: 'Premium'
};
const BILLING_CYCLE_DAYS = 30;

function hasPlanAccess(activePlan = 'Free', requiredPlan = 'Free') {
  return (PLAN_ORDER[activePlan] || 0) >= (PLAN_ORDER[requiredPlan] || 0);
}

function getRequiredPlanForLesson(lesson) {
  return CATEGORY_PLAN_ACCESS[lesson.category] || 'Free';
}

function userKey(email) {
  return email.replace(/\./g, ',');
}

function restoreEmail(key) {
  return key.replace(/,/g, '.');
}

function loadUsersFromLocalStorage() {
  try {
    const stored = localStorage.getItem('tutorlogUsers');
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('LocalStorage read failed', error);
    return {};
  }
}

function saveUsersToLocalStorage() {
  try {
    localStorage.setItem('tutorlogUsers', JSON.stringify(registeredUsers));
  } catch (error) {
    console.error('LocalStorage save failed', error);
  }
}

async function initCloudStorage() {
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes('YOUR_FIREBASE')) {
    return false;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    firebaseDb = firebase.database();
    return true;
  } catch (error) {
    console.error('Firebase initialization failed', error);
    return false;
  }
}

async function fetchUsersFromCloud() {
  if (!firebaseDb) return {};

  try {
    const snapshot = await firebaseDb.ref('users').get();
    const cloudUsers = {};
    if (snapshot.exists()) {
      const data = snapshot.val();
      Object.keys(data).forEach(key => {
        cloudUsers[restoreEmail(key)] = data[key];
      });
    }
    return cloudUsers;
  } catch (error) {
    console.error('Cloud user load failed', error);
    return {};
  }
}

async function saveUserToCloud(email, userData) {
  if (!firebaseDb) return;

  try {
    await firebaseDb.ref(`users/${userKey(email)}`).set(userData);
  } catch (error) {
    console.error('Cloud user save failed', error);
  }
}

async function deleteUserFromCloud(email) {
  if (!firebaseDb) return;

  try {
    await firebaseDb.ref(`users/${userKey(email)}`).remove();
  } catch (error) {
    console.error('Cloud user delete failed', error);
  }
}

async function loadRegisteredUsers() {
  const localUsers = loadUsersFromLocalStorage();
  Object.assign(registeredUsers, localUsers);
  if (firebaseDb) {
    const cloudUsers = await fetchUsersFromCloud();
    Object.assign(registeredUsers, cloudUsers);
  }

  Object.values(registeredUsers).forEach(user => {
    if (!Array.isArray(user.favorites)) {
      user.favorites = [];
    }
    if (!user.stats || typeof user.stats !== 'object') {
      user.stats = {
        completedLessons: 0,
        learningHours: 0,
        currentStreak: 0
      };
    } else {
      user.stats.completedLessons = user.stats.completedLessons || 0;
      user.stats.learningHours = user.stats.learningHours || 0;
      user.stats.currentStreak = user.stats.currentStreak || 0;
    }
    user.plan = user.plan || 'Standard';
    user.phone = user.phone || '';
    user.bio = user.bio || '';
    normalizeSubscription(user);
  });

  saveUsersToLocalStorage();
}
function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

function formatNaira(amount) {
  return `₦${Number(amount || 0).toLocaleString('en-NG')}`;
}

function formatDate(value) {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function collectPaymentDetails(plan, amount) {
  const cardName = prompt(`Enter cardholder name for ${plan} (${formatNaira(amount)}):`);
  if (!cardName) return null;

  const cardNumberInput = prompt('Enter card number (16 digits):');
  if (!cardNumberInput) return null;
  const cardNumber = cardNumberInput.replace(/\s+/g, '');
  if (!/^\d{16}$/.test(cardNumber)) {
    showNotification('Invalid card number. Use exactly 16 digits.');
    return null;
  }

  const expiry = prompt('Enter expiry date (MM/YY):');
  if (!expiry) return null;
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    showNotification('Invalid expiry format. Use MM/YY.');
    return null;
  }

  const cvv = prompt('Enter CVV (3 digits):');
  if (!cvv) return null;
  if (!/^\d{3}$/.test(cvv)) {
    showNotification('Invalid CVV. Use exactly 3 digits.');
    return null;
  }

  return {
    cardName: cardName.trim(),
    cardLast4: cardNumber.slice(-4),
    expiry
  };
}

async function processFakePayment(plan, amount) {
  const paymentDetails = collectPaymentDetails(plan, amount);
  if (!paymentDetails) return null;

  showNotification(`Processing payment of ${formatNaira(amount)}...`, 1500);
  await new Promise(resolve => setTimeout(resolve, 1200));
  showNotification(`Payment successful for ${plan} (card ****${paymentDetails.cardLast4})`);
  return paymentDetails;
}

function createSubscription(plan = 'Free', startDate = new Date()) {
  const amount = PLAN_PRICES[plan] || 0;
  const paidPlan = amount > 0;
  const start = startDate.toISOString();
  return {
    plan,
    status: 'active',
    billingCycle: paidPlan ? 'monthly' : 'none',
    startDate: start,
    nextBillingDate: paidPlan ? addDays(startDate, BILLING_CYCLE_DAYS) : null,
    amount,
    currency: 'NGN',
    autoRenew: paidPlan,
    cancelledAt: null,
    paymentHistory: paidPlan
      ? [{ date: start, amount, status: 'paid', reference: `SUB-${Date.now()}` }]
      : []
  };
}

function normalizeSubscription(user) {
  const fallbackPlan = user.plan || 'Standard';
  const existing = user.subscription || {};
  const plan = existing.plan || fallbackPlan;
  const amount = PLAN_PRICES[plan] || 0;
  const paidPlan = amount > 0;
  const startDate = existing.startDate || new Date().toISOString();
  const defaultNextBilling = paidPlan ? addDays(new Date(startDate), BILLING_CYCLE_DAYS) : null;

  user.subscription = {
    plan,
    status: existing.status || 'active',
    billingCycle: paidPlan ? 'monthly' : 'none',
    startDate,
    nextBillingDate: paidPlan ? (existing.nextBillingDate || defaultNextBilling) : null,
    amount,
    currency: 'NGN',
    autoRenew: paidPlan ? existing.autoRenew !== false : false,
    cancelledAt: existing.cancelledAt || null,
    paymentHistory: Array.isArray(existing.paymentHistory) ? existing.paymentHistory : []
  };

  user.plan = plan;
}

function getPlanButtonLabel(targetPlan, currentPlan) {
  if (targetPlan === currentPlan) return 'Current Plan';
  if ((PLAN_ORDER[targetPlan] || 0) > (PLAN_ORDER[currentPlan] || 0)) {
    return `Upgrade to ${targetPlan}`;
  }
  return `Switch to ${targetPlan}`;
}

function renderSubscriptionSection() {
  if (!currentUser) return;
  const user = getCurrentUserData();
  if (!user) return;

  normalizeSubscription(user);
  const subscription = user.subscription;
  const activePlan = subscription.plan;
  const billingDateText = formatDate(subscription.nextBillingDate);

  currentSubscriptionDisplay.textContent = `${activePlan} Plan`;
  if (nextBillingDate) {
    nextBillingDate.textContent = billingDateText;
  }

  if (activePlan === 'Free') {
    subscriptionNotice.textContent = 'You are on the Free plan. Upgrade anytime to unlock full course access.';
    if (manageBillingButton) {
      manageBillingButton.textContent = 'View Billing Options';
    }
  } else if (subscription.status === 'cancelled' || subscription.autoRenew === false) {
    subscriptionNotice.textContent = `Your ${activePlan} plan is cancelled and remains active until ${billingDateText}.`;
    if (manageBillingButton) {
      manageBillingButton.textContent = 'Reactivate Auto-Renew';
    }
  } else {
    subscriptionNotice.textContent = `${activePlan} renews every month at ${formatNaira(subscription.amount)}.`;
    if (manageBillingButton) {
      manageBillingButton.textContent = 'Manage Billing';
    }
  }

  planButtons.forEach(button => {
    const targetPlan = button.getAttribute('data-plan');
    button.textContent = getPlanButtonLabel(targetPlan, activePlan);
    button.disabled = targetPlan === activePlan;
  });
}

function ensureDemoAccount() {
  const demoEmail = 'email@test.com';
  if (!registeredUsers[demoEmail]) {
    registeredUsers[demoEmail] = {
      name: 'Demo User',
      password: 'password123',
      plan: 'Standard',
      phone: '',
      bio: '',
      favorites: [],
      stats: {
        completedLessons: 0,
        learningHours: 0,
        currentStreak: 0
      },
      subscription: createSubscription('Standard')
    };
    saveUsersToLocalStorage();
  } else {
    normalizeSubscription(registeredUsers[demoEmail]);
  }
}

function loadLastLoginEmail() {
  const lastEmail = localStorage.getItem('tutorlogLastEmail');
  if (lastEmail) {
    emailInput.value = lastEmail;
  }
}

function saveLastLoginEmail(email) {
  if (email) {
    localStorage.setItem('tutorlogLastEmail', email);
  }
}

function getCurrentUserData() {
  if (!currentUser) return null;
  return registeredUsers[currentUser.email] || null;
}

function getUserFavorites() {
  const user = getCurrentUserData();
  return new Set(user?.favorites || []);
}

function isLessonFavorite(lessonId) {
  return getUserFavorites().has(lessonId);
}

function toggleFavorite(event, lessonId) {
  if (event && event.stopPropagation) {
    event.stopPropagation();
  }

  if (!currentUser) {
    showNotification('Please login to save favorites');
    return;
  }

  const user = getCurrentUserData();
  if (!user) return;
  if (!Array.isArray(user.favorites)) user.favorites = [];

  const index = user.favorites.indexOf(lessonId);
  const isFavorite = index !== -1;
  if (isFavorite) {
    user.favorites.splice(index, 1);
    showNotification('Lesson removed from favorites');
  } else {
    user.favorites.push(lessonId);
    showNotification('Lesson added to favorites');
  }

  saveUsersToLocalStorage();
  saveUserToCloud(currentUser.email, user);
  updateDashboard();
  renderLessons({
    search: searchLessons.value,
    category: categoryFilter.value,
    difficulty: difficultyFilter.value
  });
  updateLessonFavoriteButton(lessonId);
}

function updateLessonFavoriteButton(lessonId) {
  if (!lessonFavoriteButton) return;
  const favoriteText = isLessonFavorite(lessonId) ? '★ Favorited' : '⭐ Add to Favorites';
  lessonFavoriteButton.textContent = favoriteText;
}

let sampleLessons = [
  {
    id: 1,
    title: 'JavaScript for Nigerian Startups',
    category: 'programming',
    difficulty: 'intermediate',
    duration: '45 min',
    instructor: 'Chinedu Okafor',
    description: 'Build practical web features used in Lagos startup products, from forms to dashboard widgets.',
    image: '🇳🇬'
  },
  {
    id: 2,
    title: 'React Hooks for Fintech Dashboards',
    category: 'programming',
    difficulty: 'advanced',
    duration: '60 min',
    instructor: 'Aisha Bello',
    description: 'Create responsive financial dashboards inspired by real Nigerian fintech product flows.',
    image: '⚛️'
  },
  {
    id: 3,
    title: 'Python for SME Sales Analysis',
    category: 'programming',
    difficulty: 'beginner',
    duration: '50 min',
    instructor: 'Tunde Adebayo',
    description: 'Learn pandas and visualization basics using sample sales data from Nigerian small businesses.',
    image: '🐍'
  },
  {
    id: 4,
    title: 'Professional English for Customer Support',
    category: 'languages',
    difficulty: 'beginner',
    duration: '30 min',
    instructor: 'Ngozi Eze',
    description: 'Practice clear speaking and writing for support teams handling local and global customers.',
    image: '🇬🇧'
  },
  {
    id: 5,
    title: 'Business Communication in Nigerian Workplaces',
    category: 'business',
    difficulty: 'intermediate',
    duration: '40 min',
    instructor: 'Femi Balogun',
    description: 'Master email, meeting, and presentation communication for modern teams in Nigeria.',
    image: '💼'
  },
  {
    id: 6,
    title: 'UI/UX Design for Low-Bandwidth Users',
    category: 'design',
    difficulty: 'beginner',
    duration: '55 min',
    instructor: 'Mariam Yusuf',
    description: 'Design accessible interfaces that perform well on slower networks common in many regions.',
    image: '🎨'
  },
  {
    id: 7,
    title: 'JAMB Mathematics Crash Course',
    category: 'nigerian-studies',
    difficulty: 'beginner',
    duration: '65 min',
    instructor: 'Uche Nwosu',
    description: 'Review algebra, trigonometry, and word problems commonly tested in JAMB examinations.',
    image: '🧮'
  },
  {
    id: 8,
    title: 'WAEC English Exam Strategies',
    category: 'nigerian-studies',
    difficulty: 'intermediate',
    duration: '50 min',
    instructor: 'Bisi Alade',
    description: 'Learn proven comprehension, essay, and summary techniques for better WAEC performance.',
    image: '📘'
  },
  {
    id: 9,
    title: 'Introduction to Nigerian History',
    category: 'nigerian-studies',
    difficulty: 'beginner',
    duration: '45 min',
    instructor: 'Halima Garba',
    description: 'Explore major historical periods, regions, and milestones that shaped modern Nigeria.',
    image: '🏛️'
  },
  {
    id: 10,
    title: 'Yoruba for Everyday Conversation',
    category: 'languages',
    difficulty: 'beginner',
    duration: '35 min',
    instructor: 'Adeola Akinyemi',
    description: 'Build confidence with greetings, market phrases, and practical daily Yoruba expressions.',
    image: '🗣️'
  },
  {
    id: 11,
    title: 'Hausa for Business Interactions',
    category: 'languages',
    difficulty: 'intermediate',
    duration: '40 min',
    instructor: 'Sani Musa',
    description: 'Learn useful Hausa phrases and etiquette for trade, negotiation, and customer communication.',
    image: '🤝'
  },
  {
    id: 12,
    title: 'Agribusiness Fundamentals in Nigeria',
    category: 'business',
    difficulty: 'beginner',
    duration: '55 min',
    instructor: 'Ruth Danjuma',
    description: 'Understand value chains, market access, and business planning for local agribusiness ventures.',
    image: '🌾'
  },
  {
    id: 13,
    title: 'Digital Marketing for Nigerian SMEs',
    category: 'business',
    difficulty: 'intermediate',
    duration: '50 min',
    instructor: 'Kehinde Ajayi',
    description: 'Run effective campaigns across social platforms and messaging channels popular in Nigeria.',
    image: '📣'
  },
  {
    id: 14,
    title: 'Brand Design Inspired by Nigerian Culture',
    category: 'design',
    difficulty: 'advanced',
    duration: '60 min',
    instructor: 'Ireti Afolayan',
    description: 'Create brand systems using local color, typography, and storytelling references thoughtfully.',
    image: '🧵'
  }
];

let notificationTimeout = null;

// ==================== UTILITY FUNCTIONS ====================
function showNotification(message, duration = 3000) {
  notificationBar.textContent = message;
  notificationBar.classList.remove('hidden');
  if (notificationTimeout) clearTimeout(notificationTimeout);
  notificationTimeout = setTimeout(() => {
    notificationBar.classList.add('hidden');
  }, duration);
}

function showPage(pageId) {
  [loginPage, registerPage, forgotPage, dashboardPage, lessonsPage, lessonPage, subscriptionPage, profilePage]
    .forEach(page => {
      if (page) page.classList.add('hidden');
    });

  const pageToShow = document.getElementById(pageId);
  if (pageToShow) pageToShow.classList.remove('hidden');

  if (pageId === 'loginPage') {
    loadLastLoginEmail();
  }

  // Show/hide navigation
  if (pageId === 'loginPage' || pageId === 'registerPage' || pageId === 'forgotPage') {
    topNav.style.display = 'none';
  } else {
    topNav.style.display = 'flex';
  }

  // Update content when showing pages
  if (pageId === 'dashboardPage') updateDashboard();
  if (pageId === 'lessonsPage') renderLessons();
  if (pageId === 'subscriptionPage') renderSubscriptionSection();
  if (pageId === 'profilePage') loadProfileData();
}

function updateDashboard() {
  userNameDisplay.textContent = currentUser?.name || 'User';
  dashboardPlanText.textContent = `Current Plan: ${userStats.activePlan}`;
  if (currentSubscriptionDisplay) {
    currentSubscriptionDisplay.textContent = `${userStats.activePlan} Plan`;
  }
  completedLessonsDisplay.textContent = userStats.completedLessons;
  learningHoursDisplay.textContent = userStats.learningHours + 'h';
  streakDisplay.textContent = userStats.currentStreak + ' days';
  const nextAvailableLesson = sampleLessons.find(lesson =>
    hasPlanAccess(userStats.activePlan, getRequiredPlanForLesson(lesson))
  );
  nextLessonTitle.textContent = nextAvailableLesson?.title || 'Upgrade plan to unlock more lessons';
  nextLessonText.textContent = nextAvailableLesson ? 'Progress: 60% complete' : 'No lesson access on current plan';

  const monthlyGoal = 10;
  const progressValue = Math.min(100, Math.round((userStats.completedLessons / monthlyGoal) * 100));
  const goalText = `${progressValue}% of goal completed`;
  const nextMilestoneNumber = Math.min(monthlyGoal, userStats.completedLessons + 1);

  const goalFill = document.getElementById('goalProgressFill');
  const goalProgressText = document.getElementById('goalProgressText');
  const nextMilestone = document.getElementById('nextMilestone');
  const goalSummary = document.getElementById('goalSummary');
  const goalBadge = document.getElementById('goalBadge');

  if (goalFill) goalFill.style.width = `${progressValue}%`;
  if (goalProgressText) goalProgressText.textContent = goalText;
  if (nextMilestone) nextMilestone.textContent = `Next milestone: complete ${nextMilestoneNumber} lessons`;
  if (goalSummary) goalSummary.textContent = userStats.completedLessons >= monthlyGoal
    ? '👏 Your monthly goal is complete! Keep the streak going.'
    : 'Keep learning to unlock your next achievement.';
  if (goalBadge) goalBadge.textContent = progressValue >= 80 ? 'Almost there' : 'On track';

  // Update activity
  activityList.innerHTML = userStats.completedLessons > 0 
    ? `<p>✓ Completed ${userStats.completedLessons} lesson(s)</p>`
    : '<p class="empty-state">No recent activity. Start learning today!</p>';

  // Show recommended lessons
  const recommended = sampleLessons
    .filter(lesson => hasPlanAccess(userStats.activePlan, getRequiredPlanForLesson(lesson)))
    .slice(0, 3);
  recommendedLessons.innerHTML = recommended.length > 0
    ? recommended.map(lesson => createLessonCard(lesson)).join('')
    : '<p class="empty-state">Upgrade your plan to unlock recommended lessons.</p>';

  // Show favorite lessons
  if (favoriteLessonsList) {
    const favoriteIds = getUserFavorites();
    const favorites = sampleLessons.filter(lesson => favoriteIds.has(lesson.id));
    favoriteLessonsList.innerHTML = favorites.length > 0
      ? favorites.map(lesson => createLessonCard(lesson)).join('')
      : '<p class="empty-state">No favorite lessons yet. Add favorites from the lessons page.</p>';
  }
}

function createLessonCard(lesson) {
  const requiredPlan = getRequiredPlanForLesson(lesson);
  const unlocked = hasPlanAccess(userStats.activePlan, requiredPlan);
  const favoriteClass = isLessonFavorite(lesson.id) ? 'favorite-active' : '';
  const favoriteText = isLessonFavorite(lesson.id) ? '♥' : '♡';
  return `
    <div class="lesson-card-mini ${unlocked ? '' : 'lesson-locked'}" onclick="handleLessonSelection(${lesson.id})">
      <div class="lesson-card-image">${lesson.image}</div>
      <button type="button" class="favorite-icon ${favoriteClass}" onclick="toggleFavorite(event, ${lesson.id})" ${unlocked ? '' : 'disabled'}>
        ${favoriteText}
      </button>
      <h3>${lesson.title}</h3>
      <p class="lesson-meta">${lesson.difficulty} • ${lesson.duration}${unlocked ? '' : ` • 🔒 ${requiredPlan}+`}</p>
      <button class="primary-button small">${unlocked ? 'Learn More' : `Upgrade to ${requiredPlan}`}</button>
    </div>
  `;
}

function renderLessons(filter = {}) {
  let filteredLessons = sampleLessons;

  if (filter.category) {
    filteredLessons = filteredLessons.filter(l => l.category === filter.category);
  }
  if (filter.difficulty) {
    filteredLessons = filteredLessons.filter(l => l.difficulty === filter.difficulty);
  }
  if (filter.search) {
    const searchTerm = filter.search.toLowerCase();
    filteredLessons = filteredLessons.filter(l => 
      l.title.toLowerCase().includes(searchTerm) ||
      l.description.toLowerCase().includes(searchTerm)
    );
  }

  lessonsGrid.innerHTML = filteredLessons
    .map(lesson => {
      const favoriteClass = isLessonFavorite(lesson.id) ? 'favorite-active' : '';
      const favoriteText = isLessonFavorite(lesson.id) ? '♥' : '♡';
      const requiredPlan = getRequiredPlanForLesson(lesson);
      const unlocked = hasPlanAccess(userStats.activePlan, requiredPlan);
      return `
        <div class="lesson-card-full ${unlocked ? '' : 'lesson-locked'}" onclick="handleLessonSelection(${lesson.id})">
          <div class="card-top">
            <div class="card-image">${lesson.image}</div>
            <button type="button" class="favorite-icon ${favoriteClass}" onclick="toggleFavorite(event, ${lesson.id})" ${unlocked ? '' : 'disabled'}>
              ${favoriteText}
            </button>
          </div>
          <div class="card-content">
            <h3>${lesson.title}</h3>
            <p>${lesson.description}</p>
            ${unlocked ? '' : `<p class="lesson-meta">🔒 Requires ${requiredPlan} plan or higher</p>`}
            <div class="card-footer">
              <span>👨‍🏫 ${lesson.instructor}</span>
              <span>${lesson.difficulty}</span>
              <span>⏱️ ${lesson.duration}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function handleLessonSelection(lessonId) {
  const lesson = sampleLessons.find(l => l.id === lessonId);
  if (!lesson) return;

  const requiredPlan = getRequiredPlanForLesson(lesson);
  const activePlan = userStats.activePlan || 'Free';
  if (!hasPlanAccess(activePlan, requiredPlan)) {
    showNotification(`${lesson.title} is locked. Upgrade to ${requiredPlan} plan to access this subject.`);
    return;
  }

  openLesson(lessonId);
}

function openLesson(lessonId) {
  const lesson = sampleLessons.find(l => l.id === lessonId);
  if (!lesson) return;

  currentLessonId = lessonId;
  lessonTitle.textContent = lesson.title;
  document.getElementById('lessonVideoTitle').textContent = lesson.title;
  lessonDuration.textContent = lesson.duration;
  lessonLevel.textContent = lesson.difficulty;
  lessonInstructor.textContent = lesson.instructor;
  lessonDescription.textContent = lesson.description;

  showPage('lessonPage');
  updateLessonFavoriteButton(lessonId);
}

function loadProfileData() {
  if (!currentUser) return;
  const user = getCurrentUserData();
  if (!user) return;

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
  profileAvatar.textContent = initials;
  profileName.textContent = user.name;
  profileEmail.textContent = currentUser.email;
  profilePlan.textContent = `Plan: ${user.plan || userStats.activePlan}`;

  profileNameInput.value = user.name;
  profilePhoneInput.value = user.phone || '';
  profileBioInput.value = user.bio || '';
}

// ==================== EVENT LISTENERS ====================

// Navigation
const viewButtons = document.querySelectorAll('[data-view]');
viewButtons.forEach(button => {
  button.addEventListener('click', () => {
    const view = button.getAttribute('data-view');
    showPage(`${view}Page`);
  });
});

if (manageBillingButton) {
  manageBillingButton.addEventListener('click', async () => {
    await handleManageBilling();
  });
}

logoutButton.addEventListener('click', () => {
  currentUser = null;
  userStats = { completedLessons: 0, learningHours: 0, currentStreak: 0, activePlan: 'Standard' };
  emailInput.value = '';
  passwordInput.value = '';
  showNotification('Logged out successfully');
  showPage('loginPage');
});

profileButton.addEventListener('click', () => {
  if (currentUser) showPage('profilePage');
});

// Auth - Login
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    showNotification('Please enter email and password');
    return;
  }

  if (!/^[A-Za-z0-9]+$/.test(password)) {
    showNotification('Password may only include letters and numbers');
    return;
  }

  const user = registeredUsers[email];
  if (!user || user.password !== password) {
    showNotification('Invalid email or password. Use the same password you registered with.');
    return;
  }

  saveLastLoginEmail(email);
  currentUser = {
    email,
    name: user.name,
    phone: user.phone || '',
    bio: user.bio || ''
  };
  userStats = {
    completedLessons: user.stats.completedLessons,
    learningHours: user.stats.learningHours,
    currentStreak: user.stats.currentStreak,
    activePlan: user.subscription?.plan || user.plan
  };
  emailInput.value = '';
  passwordInput.value = '';
  showNotification(`Welcome back, ${user.name}!`);
  showPage('dashboardPage');
});

// Auth - Register
showRegisterButton.addEventListener('click', () => showPage('registerPage'));
showForgotButton.addEventListener('click', () => showPage('forgotPage'));
backToLoginButton.addEventListener('click', () => showPage('loginPage'));
cancelRegisterButton.addEventListener('click', () => showPage('loginPage'));

forgotForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = forgotEmailInput.value.trim().toLowerCase();
  if (!email) {
    showNotification('Please enter your email address');
    return;
  }

  const user = registeredUsers[email];
  if (!user) {
    showNotification('No account found with that email');
    return;
  }

  showNotification('Recovery details sent. Use your registered password to sign in.');
  emailInput.value = email;
  forgotEmailInput.value = '';
  showPage('loginPage');
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = registerNameInput.value.trim();
  const email = registerEmailInput.value.trim().toLowerCase();
  const password = registerPasswordInput.value.trim();
  const confirm = registerConfirmInput.value.trim();
  const plan = registerPlanSelect.value;

  if (!name || !email || !password || !confirm || !plan) {
    showNotification('Please fill in all fields');
    return;
  }

  if (password.length < 6 || password.length > 10) {
    showNotification('Password must be between 6 and 10 characters');
    return;
  }

  if (!/^[A-Za-z0-9]+$/.test(password)) {
    showNotification('Password may only include letters and numbers');
    return;
  }

  if (password !== confirm) {
    showNotification('Passwords do not match');
    return;
  }


  if (registeredUsers[email]) {
    showNotification('Email already registered');
    return;
  }

  const newUser = {
    name,
    password,
    plan,
    phone: '',
    bio: '',
    favorites: [],
    stats: {
      completedLessons: 0,
      learningHours: 0,
      currentStreak: 0
    },
    subscription: createSubscription(plan)
  };
  registeredUsers[email] = newUser;
  saveUsersToLocalStorage();
  await saveUserToCloud(email, newUser);
  saveLastLoginEmail(email);

  showNotification(`Account created! Welcome, ${name}!`);
  
  emailInput.value = email;
  passwordInput.value = '';
  registerNameInput.value = '';
  registerEmailInput.value = '';
  registerPasswordInput.value = '';
  registerConfirmInput.value = '';
  registerPlanSelect.value = '';
  
  showPage('loginPage');
});

// Lessons
searchLessons.addEventListener('input', () => renderLessons({
  search: searchLessons.value,
  category: categoryFilter.value,
  difficulty: difficultyFilter.value
}));

categoryFilter.addEventListener('change', () => renderLessons({
  search: searchLessons.value,
  category: categoryFilter.value,
  difficulty: difficultyFilter.value
}));

difficultyFilter.addEventListener('change', () => renderLessons({
  search: searchLessons.value,
  category: categoryFilter.value,
  difficulty: difficultyFilter.value
}));

// Lesson detail
backFromLessonButton.addEventListener('click', () => showPage('lessonsPage'));
continueLessonButton.addEventListener('click', () => showPage('lessonsPage'));

lessonFavoriteButton.addEventListener('click', () => {
  if (currentLessonId !== null) {
    toggleFavorite(null, currentLessonId);
  }
});

completeLessonButton.addEventListener('click', async () => {
  userStats.completedLessons++;
  userStats.learningHours = Math.floor(userStats.completedLessons * 0.75);
  userStats.currentStreak = Math.min(userStats.completedLessons, 7);

  if (currentUser && registeredUsers[currentUser.email]) {
    registeredUsers[currentUser.email].stats = {
      completedLessons: userStats.completedLessons,
      learningHours: userStats.learningHours,
      currentStreak: userStats.currentStreak
    };
    saveUsersToLocalStorage();
    await saveUserToCloud(currentUser.email, registeredUsers[currentUser.email]);
  }

  showNotification('🎉 Lesson completed! Great progress!');
  showPage('dashboardPage');
});

downloadResourcesButton.addEventListener('click', () => {
  showNotification('📥 Resources downloaded!');
});

// Subscription
planButtons.forEach(button => {
  button.addEventListener('click', async () => {
    const plan = button.getAttribute('data-plan');
    await handlePlanChange(plan);
  });
});

// Profile
profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  currentUser.name = profileNameInput.value;
  currentUser.phone = profilePhoneInput.value;
  currentUser.bio = profileBioInput.value;

  if (registeredUsers[currentUser.email]) {
    registeredUsers[currentUser.email] = {
      ...registeredUsers[currentUser.email],
      name: currentUser.name,
      phone: currentUser.phone,
      bio: currentUser.bio,
      plan: userStats.activePlan
    };
    saveUsersToLocalStorage();
    await saveUserToCloud(currentUser.email, registeredUsers[currentUser.email]);
  }

  showNotification('Profile updated successfully!');
  updateDashboard();
});

backFromProfileButton.addEventListener('click', () => showPage('dashboardPage'));

document.getElementById('deleteAccountButton').addEventListener('click', async () => {
  if (!currentUser) {
    showNotification('Please login first');
    return;
  }
  if (confirm('Are you sure? This cannot be undone.')) {
    const email = currentUser.email;
    delete registeredUsers[email];
    saveUsersToLocalStorage();
    await deleteUserFromCloud(email);
    currentUser = null;
    showNotification('Account deleted');
    showPage('loginPage');
  }
});

// ==================== INITIALIZE ====================
async function initApp() {
  await initCloudStorage();
  await loadRegisteredUsers();
  ensureDemoAccount();
  loadLastLoginEmail();
  showPage('loginPage');
}

initApp();
