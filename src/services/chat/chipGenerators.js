// src/services/chat/chipGenerators.js

// Generate city chips with popular UK cities and optional user location
export const generateCityChips = (userLocation = null) => {
  const popularUKCities = [
    'London', 'Manchester', 'Birmingham', 'Leeds', 'Liverpool', 'Newcastle',
    'Sheffield', 'Bristol', 'Nottingham', 'Leicester', 'Coventry', 'Bradford',
    'Hull', 'Cardiff', 'Swansea', 'Newport', 'Stoke-on-Trent', 'Wolverhampton',
    'Plymouth', 'Derby', 'Brighton', 'Southampton', 'Reading', 'Dudley',
    'Walsall', 'Rotherham', 'Preston', 'Middlesbrough', 'Oxford', 'Portsmouth'
  ];

  // Always include user's location if provided
  let selectedCities = userLocation ? [userLocation] : [];

  // Add 4-5 random popular cities (excluding user's location if it's in the list)
  const availableCities = popularUKCities.filter(city =>
    !selectedCities.includes(city) && city !== userLocation
  );

  // Randomly select 4-5 cities
  const numToSelect = Math.min(5, availableCities.length);
  const shuffled = [...availableCities].sort(() => 0.5 - Math.random());
  selectedCities = [...selectedCities, ...shuffled.slice(0, numToSelect)];

  // Shuffle the final list
  selectedCities.sort(() => 0.5 - Math.random());

  return selectedCities.map(city => ({
    id: `city_${city.toLowerCase().replace(/\s+/g, '_')}`,
    label: city,
    action: `action:select_city_${city.toLowerCase().replace(/\s+/g, '_')}`,
    type: 'send_action',
    priority: 'primary'
  }));
};

// Generate date chips for common time options
export const generateDateChips = () => {
  const today = new Date();
  const dateOptions = [];

  // This weekend (Saturday)
  const thisWeekend = new Date(today);
  const daysUntilSaturday = (6 - today.getDay()) % 7;
  thisWeekend.setDate(today.getDate() + (daysUntilSaturday === 0 ? 7 : daysUntilSaturday));
  dateOptions.push({
    id: 'date_this_weekend',
    label: 'This Weekend',
    action: `action:set_date_this_weekend`,
    type: 'send_action',
    priority: 'primary'
  });

  // Next weekend
  dateOptions.push({
    id: 'date_next_weekend',
    label: 'Next Weekend',
    action: `action:set_date_next_weekend`,
    type: 'send_action',
    priority: 'primary'
  });

  // Next month
  const nextMonth = new Date(today);
  nextMonth.setMonth(today.getMonth() + 1);
  const monthName = nextMonth.toLocaleDateString('en-GB', { month: 'long' });
  dateOptions.push({
    id: 'date_next_month',
    label: `Next Month (${monthName})`,
    action: `action:set_date_next_month`,
    type: 'send_action',
    priority: 'primary'
  });

  // Flexible
  dateOptions.push({
    id: 'date_flexible',
    label: "I'm Flexible",
    action: `action:set_date_flexible`,
    type: 'send_action',
    priority: 'secondary'
  });

  return dateOptions;
};

// Generate duration chips for session length selection
export const generateDurationChips = () => {
  return [
    {
      id: 'duration_two_hours',
      label: '2 hours',
      action: 'action:set_duration_two_hours',
      type: 'send_action',
      priority: 'primary',
    },
    {
      id: 'duration_half_day',
      label: 'Half day (4-6 hours)',
      action: 'action:set_duration_half_day',
      type: 'send_action',
      priority: 'primary',
    },
    {
      id: 'duration_full_day',
      label: 'Full day (8+ hours)',
      action: 'action:set_duration_full_day',
      type: 'send_action',
      priority: 'primary',
    },
    {
      id: 'duration_one_hour',
      label: 'Just 1 hour',
      action: 'action:set_duration_one_hour',
      type: 'send_action',
      priority: 'secondary',
    },
  ];
};

// Generate chips for capturing special requests
export const generateSpecialRequestChips = () => {
  return [
    {
      id: 'special_requests_yes',
      label: 'Add special requests',
      action: 'action:capture_special_requests',
      type: 'send_action',
      priority: 'primary',
    },
    {
      id: 'special_requests_no',
      label: 'No special requests',
      action: 'action:skip_special_requests',
      type: 'send_action',
      priority: 'secondary',
    },
  ];
};

// Type-aware budget chips (UK-focused)
export const getBudgetChipsForType = (type) => {
  const t = (type || '').toLowerCase();
  // Each chip maps to existing budget handlers to avoid adding new action types
  const chip = (id, label, action) => ({ id, label, action, type: 'send_action', priority: 'primary' });

  switch (t) {
    case 'portrait':
      // Portrait sessions often lower; start with low brackets
      return [
        chip('budget_under_100', 'Under £100', 'set_budget_under_100'),
        chip('budget_under_250', 'Under £250', 'set_budget_under_250'),
        chip('budget_under_500', 'Under £500', 'set_budget_under_500'),
        { id: 'budget_500_1000', label: '£500-1000', action: 'set_budget_500_1000', type: 'send_action', priority: 'secondary' },
      ];
    case 'headshot':
      // Headshots often low-first as well
      return [
        chip('budget_under_100', 'Under £100', 'set_budget_under_100'),
        chip('budget_under_250', 'Under £250', 'set_budget_under_250'),
        chip('budget_under_500', 'Under £500', 'set_budget_under_500'),
        { id: 'budget_500_1000', label: '£500-1000', action: 'set_budget_500_1000', type: 'send_action', priority: 'secondary' },
      ];
    case 'event':
      // Simplified: Under £500 and £500+ to avoid showing overly high starting ranges
      return [
        chip('budget_under_500', 'Under £500', 'set_budget_under_500'),
        chip('budget_over_500', '£500+', 'set_budget_500_1000'),
      ];
    case 'commercial':
      // Option A: low-first, simple ranges
      return [
        chip('budget_under_500', 'Under £500', 'set_budget_under_500'),
        chip('budget_500_1500', '£500-£1,500', 'set_budget_500_1500'),
        chip('budget_1500_5000', '£1,500-£5,000', 'set_budget_1500_5000'),
        { id: 'budget_5000_plus', label: '£5,000+', action: 'set_budget_5000_plus', type: 'send_action', priority: 'secondary' },
      ];
    case 'wedding':
    default:
      // Keep existing wedding-centric defaults
      return [
        chip('budget_500_1000', '£500-1000', 'set_budget_500_1000'),
        chip('budget_1000_2000', '£1000-2000', 'set_budget_1000_2000'),
        chip('budget_2000_5000', '£2000-5000', 'set_budget_2000_5000'),
        { id: 'budget_5000_plus', label: '£5000+', action: 'set_budget_5000_plus', type: 'send_action', priority: 'secondary' },
      ];
  }
};

export const getDefaultBudgetRangeForType = (type) => {
  const t = (type || '').toLowerCase();
  switch (t) {
    case 'portrait':
      return { min: 100, max: 500 };
    case 'headshot':
      return { min: 100, max: 500 };
    case 'event':
      return { min: 0, max: 500 };
    case 'commercial':
      return { min: 0, max: 500 };
    case 'wedding':
    default:
      return { min: 1000, max: 2000 };
  }
};
