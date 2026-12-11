const DRAFT_KEY = 'tripzen.travel-dna.draft';
const STEP_KEY = 'tripzen.travel-dna.step';
const USER_KEY_PREFIX = 'tripzen.travel-dna.user.';

export const EMPTY_TRAVEL_DNA = Object.freeze({
  destination_interests: [],
  travel_personality: [],
  travel_companions: [],
  budget_style: '',
  travel_pace: '',
  onboarding_completed: false,
});

const ALLOWED_VALUES = {
  destination_interests: [
    'Mountains',
    'Beaches',
    'Nature and Forests',
    'Heritage and Culture',
    'City Escapes',
    'Hidden Gems',
  ],
  travel_personality: [
    'Adventure Seeker',
    'Peace and Relaxation',
    'Food Explorer',
    'Photography Lover',
    'Spontaneous Explorer',
    'Culture Enthusiast',
  ],
  travel_companions: ['Solo', 'Friends', 'Partner', 'Family', 'Groups'],
  budget_style: ['Budget Friendly', 'Balanced', 'Premium', 'Flexible'],
  travel_pace: [
    'Slow and Peaceful',
    'Balanced Exploration',
    'Packed with Activities',
    'Surprise Me',
  ],
};

function filterValues(values, allowed) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter((value) => allowed.includes(value)))];
}

export function normalizeTravelDNA(value) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    destination_interests: filterValues(
      source.destination_interests,
      ALLOWED_VALUES.destination_interests
    ),
    travel_personality: filterValues(
      source.travel_personality,
      ALLOWED_VALUES.travel_personality
    ),
    travel_companions: filterValues(
      source.travel_companions,
      ALLOWED_VALUES.travel_companions
    ),
    budget_style: ALLOWED_VALUES.budget_style.includes(source.budget_style)
      ? source.budget_style
      : '',
    travel_pace: ALLOWED_VALUES.travel_pace.includes(source.travel_pace)
      ? source.travel_pace
      : '',
    onboarding_completed: source.onboarding_completed === true,
  };
}

function parseStoredPreferences(storage, key) {
  const raw = storage.getItem(key);
  if (!raw) return null;
  try {
    return normalizeTravelDNA(JSON.parse(raw));
  } catch {
    throw new Error('Stored Travel DNA preferences could not be read.');
  }
}

function getUserKey(uid) {
  if (typeof uid !== 'string' || !uid.trim()) {
    throw new Error('A verified Firebase user is required to save preferences.');
  }
  return `${USER_KEY_PREFIX}${encodeURIComponent(uid)}`;
}

export function readTravelDNADraft() {
  return parseStoredPreferences(sessionStorage, DRAFT_KEY);
}

export function readTravelDNADraftStep() {
  const step = Number(sessionStorage.getItem(STEP_KEY));
  return Number.isInteger(step) && step >= 0 && step < 5 ? step : 0;
}

export function writeTravelDNADraft(value, step) {
  const preferences = normalizeTravelDNA(value);
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(preferences));
  sessionStorage.setItem(STEP_KEY, String(step));
  return preferences;
}

export function clearTravelDNADraft() {
  sessionStorage.removeItem(DRAFT_KEY);
  sessionStorage.removeItem(STEP_KEY);
}

export function readUserTravelDNA(uid) {
  return parseStoredPreferences(localStorage, getUserKey(uid));
}

export function associateTravelDNADraft(uid, fallbackData) {
  const key = getUserKey(uid);
  const existing = parseStoredPreferences(localStorage, key);
  if (existing) {
    clearTravelDNADraft();
    return existing;
  }

  const draft = fallbackData
    ? normalizeTravelDNA(fallbackData)
    : readTravelDNADraft();
  if (!draft?.onboarding_completed) return null;

  const preferences = normalizeTravelDNA({
    ...draft,
    onboarding_completed: true,
  });
  localStorage.setItem(key, JSON.stringify(preferences));
  clearTravelDNADraft();
  return preferences;
}

export function updateUserTravelDNA(uid, value) {
  const preferences = normalizeTravelDNA({
    ...value,
    onboarding_completed: true,
  });
  localStorage.setItem(getUserKey(uid), JSON.stringify(preferences));
  return preferences;
}

export function getPlannerDefaultsFromTravelDNA(value) {
  const preferences = normalizeTravelDNA(value);
  const interestMap = {
    Mountains: 'Mountains & Valleys',
    Beaches: 'Beaches & Coast',
    'Nature and Forests': 'Coffee & Nature',
    'Heritage and Culture': 'Heritage & History',
    'City Escapes': 'City Escapes',
    'Hidden Gems': 'Hidden Gems',
    'Adventure Seeker': 'Adventure',
    'Peace and Relaxation': 'Wellness & Calm',
    'Food Explorer': 'Local Cuisine',
    'Photography Lover': 'Photography',
    'Spontaneous Explorer': 'Hidden Gems',
    'Culture Enthusiast': 'Heritage & History',
  };
  const budgetMap = {
    'Budget Friendly': 10000,
    Balanced: 16000,
    Premium: 36000,
  };

  const interests = [
    ...preferences.destination_interests,
    ...preferences.travel_personality,
  ]
    .map((item) => interestMap[item])
    .filter(Boolean);

  let travellerType;
  if (preferences.travel_companions.length === 1) {
    if (preferences.travel_companions[0] === 'Solo') travellerType = 'Solo';
    if (preferences.travel_companions[0] === 'Family') travellerType = 'Families';
  }

  return {
    interests: [...new Set(interests)],
    budget: budgetMap[preferences.budget_style],
    travellerType,
  };
}

export function getTravelPreferencesForRequest(value) {
  const preferences = normalizeTravelDNA(value);
  if (!preferences.onboarding_completed) return null;

  return {
    destination_interests: preferences.destination_interests,
    travel_personality: preferences.travel_personality,
    travel_companions: preferences.travel_companions,
    budget_style: preferences.budget_style,
    travel_pace: preferences.travel_pace,
  };
}
