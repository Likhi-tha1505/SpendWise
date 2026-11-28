/**
 * Format an amount as Indian Rupee (INR) or selected currency using Indian numbering system
 */
export const formatCurrency = (amount, currency = 'INR') => {
  const numeric = Number(amount) || 0;
  
  try {
    if (currency === 'INR') {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
      }).format(numeric);
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(numeric);
  } catch (e) {
    return `₹${numeric.toLocaleString('en-IN')}`;
  }
};

/**
 * Format a Date string into a human-readable representation
 */
export const formatDate = (dateString, formatStr = 'standard') => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  if (formatStr === 'short') {
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  }

  if (formatStr === 'monthYear') {
    return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Category color mappings for clean, restrained fintech visualization
 */
export const CATEGORY_COLORS = {
  // Expenses
  Housing: '#8B7CF6', // Purple
  Food: '#5B8DEF', // Soft Blue
  Transportation: '#38BDF8', // Sky
  Shopping: '#EC4899', // Pink
  Utilities: '#E5B567', // Gold / Amber
  Entertainment: '#F472B6', // Rose
  Healthcare: '#35B889', // Green
  Education: '#A78BFA', // Light Violet
  Subscriptions: '#6366F1', // Indigo
  'Other expenses': '#94A3B8', // Slate

  // Income
  Salary: '#35B889',
  Freelance: '#5B8DEF',
  Allowance: '#8B7CF6',
  Scholarship: '#E5B567',
  'Investment income': '#10B981',
  'Other income': '#94A3B8',
};

export const getCategoryColor = (category) => {
  return CATEGORY_COLORS[category] || '#94A3B8';
};
