export const THEMES = {
  white: {
    primary: '#2563eb',       // Royal Blue
    secondary: '#4f46e5',     // Indigo
    accent: '#10b981',        // Vibrant Green
    danger: '#ef4444',        // Red
    warning: '#f59e0b',       // Amber/Orange
    background: '#f8fafc',    // Soft Light Slate Blue Background
    card: '#ffffff',          // Pure White Card Background
    border: '#cbd5e1',        // Gray Border
    text: '#0f172a',          // Dark Slate Text
    textMuted: '#64748b',     // Medium Slate Gray Text
    textLight: '#94a3b8',     // Light Gray Text
    textWhite: '#ffffff',     // White text for buttons
    shadowColor: '#0f172a',
    overlay: 'rgba(15, 23, 42, 0.4)'
  },
  lavender: {
    primary: '#7c3aed',       // Rich Purple
    secondary: '#6d28d9',     // Deep Indigo/Purple
    accent: '#10b981',        // Vibrant Green
    danger: '#ef4444',        // Red
    warning: '#f59e0b',       // Amber/Orange
    background: '#faf9fe',    // Pastel Lavender background
    card: '#ffffff',          // White Card
    border: '#e8e4f8',        // Lavender Border
    text: '#2d264d',          // Purple Slate Text
    textMuted: '#72689e',     // Lavender Slate Text
    textLight: '#a78bfa',     // Light Purple Text
    textWhite: '#ffffff',
    shadowColor: '#2d264d',
    overlay: 'rgba(45, 38, 77, 0.4)'
  },
  gold: {
    primary: '#d4af37',       // Radiant Gold
    secondary: '#b89228',     // Darker gold
    accent: '#10b981',
    danger: '#ef4444',
    warning: '#f59e0b',
    background: '#090a0f',    // Deep slate black
    card: '#16171f',          // Dark card
    border: 'rgba(212, 175, 55, 0.2)', // Gold outline
    text: '#f8fafc',          // Light text
    textMuted: '#94a3b8',
    textLight: '#64748b',
    textWhite: '#ffffff',
    shadowColor: '#000000',
    overlay: 'rgba(0, 0, 0, 0.6)'
  }
};

// Fallback compatibility export
export const COLORS = THEMES.white;
