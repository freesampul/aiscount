# StartupScout Design System & Style Guide

## 🎨 Overview

StartupScout uses a modern, sleek dark theme with elegant glass effects and subtle gradients to create a premium tech startup aesthetic. The design system emphasizes minimalism, sophistication, and user experience.

## 🌙 Dark Theme Foundation

### Core Philosophy
- **Matte Black Base**: Deep, rich dark backgrounds create focus and reduce eye strain
- **Glass Morphism**: Translucent elements with backdrop blur for depth and elegance  
- **Subtle Highlights**: Carefully placed colored accents guide attention without overwhelming
- **Premium Feel**: Every element designed to feel like a high-end SaaS product

### Visual Hierarchy
1. **Primary**: Gradient text and CTA buttons
2. **Secondary**: Accent colors for status and highlights
3. **Tertiary**: Muted text and background elements
4. **Interactive**: Hover states with glow effects and scaling

## 🎨 Color Palette

### Dark Theme Colors
```css
dark: {
  50: '#f8fafc',   // Lightest (rare use)
  100: '#f1f5f9',  // Very light text
  200: '#e2e8f0',  // Light text
  300: '#cbd5e1',  // Medium-light text
  400: '#94a3b8',  // Medium text/icons
  500: '#64748b',  // Standard text
  600: '#475569',  // Dark text
  700: '#334155',  // Border/divider
  800: '#1e293b',  // Card background
  850: '#1a2332',  // Darker card background
  900: '#0f172a',  // Main background
  950: '#020617',  // Darkest background
}
```

### Brand Colors
```css
brand: {
  primary: '#6366f1',   // Indigo - main brand
  secondary: '#8b5cf6', // Purple - secondary brand
  accent: '#06b6d4',    // Cyan - accents
}
```

### Accent Colors
```css
accent: {
  blue: '#3b82f6',     // Information
  purple: '#8b5cf6',   // AI/Tech features
  pink: '#ec4899',     // Special highlights
  green: '#10b981',    // Success/positive
  orange: '#f59e0b',   // Warning/attention
  red: '#ef4444',      // Error/negative
}
```

## 🖋️ Typography

### Font Stack
```css
font-sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']
font-mono: ['SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'monospace']
```

### Font Sizes & Line Heights
- `text-xs`: 0.75rem (12px) / 1rem line-height
- `text-sm`: 0.875rem (14px) / 1.25rem line-height
- `text-base`: 1rem (16px) / 1.5rem line-height
- `text-lg`: 1.125rem (18px) / 1.75rem line-height
- `text-xl`: 1.25rem (20px) / 1.75rem line-height
- `text-2xl`: 1.5rem (24px) / 2rem line-height
- `text-3xl`: 1.875rem (30px) / 2.25rem line-height
- `text-4xl`: 2.25rem (36px) / 2.5rem line-height

### Typography Usage
- **Hero Headlines**: `text-4xl font-bold` with gradient text
- **Section Headers**: `text-2xl font-bold text-dark-100`
- **Card Titles**: `text-xl font-bold text-dark-100`
- **Body Text**: `text-base text-dark-300`
- **Captions**: `text-sm text-dark-400`
- **Labels**: `text-xs font-medium uppercase tracking-wider`

## 🔧 Components

### Glass Effect
```css
.glass-effect {
  @apply bg-dark-800/50 backdrop-blur-sm border border-dark-700/50;
}
```
**Usage**: Cards, modals, overlays, header

### Gradient Text
```css
.gradient-text {
  @apply bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent;
}
```
**Usage**: Hero titles, brand text, important headings

### Card Hover Effect
```css
.card-hover {
  @apply transition-all duration-300 hover:transform hover:scale-[1.02] hover:shadow-glow;
}
```
**Usage**: Interactive cards, clickable elements

### Button Styles
```css
.btn-primary {
  @apply bg-gradient-to-r from-brand-primary to-brand-secondary text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:shadow-glow hover:scale-105 active:scale-95;
}

.btn-secondary {
  @apply bg-dark-800 text-dark-100 border border-dark-700 px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:bg-dark-700 hover:border-dark-600;
}
```

## 🎭 Effects & Animations

### Shadows
- `shadow-dark`: Standard dark theme shadow
- `shadow-dark-lg`: Larger dark theme shadow
- `shadow-glow`: Brand color glow effect
- `shadow-glow-sm`: Subtle brand glow

### Animations
- `animate-fade-in`: Fade in over 0.5s
- `animate-slide-up`: Slide up with fade over 0.5s
- `animate-pulse-glow`: Pulsing glow effect

### Hover States
- **Scale**: `hover:scale-105` for buttons, `hover:scale-[1.02]` for cards
- **Glow**: `hover:shadow-glow` for primary elements
- **Color**: Subtle color transitions on hover

## 📐 Layout & Spacing

### Container Widths
- Max width: `max-w-7xl` (1280px)
- Padding: `px-6 lg:px-8` (24px mobile, 32px desktop)

### Spacing Scale
- `space-1`: 0.25rem (4px)
- `space-2`: 0.5rem (8px)
- `space-3`: 0.75rem (12px)
- `space-4`: 1rem (16px)
- `space-6`: 1.5rem (24px)
- `space-8`: 2rem (32px)
- `space-12`: 3rem (48px)
- `space-16`: 4rem (64px)

### Grid Systems
- Cards: `grid gap-8 md:grid-cols-2 xl:grid-cols-3`
- Content: `grid md:grid-cols-3 gap-8`

## 🎯 Component Patterns

### Card Structure
```jsx
<div className="glass-effect rounded-2xl p-6 border border-dark-700/50 card-hover">
  {/* Card content */}
</div>
```

### Form Elements
```jsx
<input className="w-full px-4 py-3 bg-dark-800/50 border border-dark-700/50 rounded-xl text-dark-100 placeholder-dark-400 focus:outline-none focus:border-brand-primary/50 focus:ring-2 focus:ring-brand-primary/20" />
```

### Icon Usage
- Size: `w-5 h-5` for inline icons, `w-6 h-6` for larger icons
- Color: Match surrounding text or use accent colors
- Always include proper accessibility labels

## 🏷️ Tag & Badge System

### Status Badges
- **Success**: `bg-accent-green/10 text-accent-green border-accent-green/20`
- **Warning**: `bg-accent-orange/10 text-accent-orange border-accent-orange/20`
- **Error**: `bg-accent-red/10 text-accent-red border-accent-red/20`
- **Info**: `bg-accent-blue/10 text-accent-blue border-accent-blue/20`

### Content Tags
- Base: `bg-dark-800/50 text-dark-300 border-dark-700/50`
- Active: `bg-brand-primary text-white`
- Rounded: `rounded-full` for tags, `rounded-lg` for badges

## 📱 Responsive Design

### Breakpoints
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

### Mobile-First Approach
- Start with mobile styles
- Use responsive prefixes (`md:`, `lg:`, `xl:`) to enhance for larger screens
- Stack elements vertically on mobile, use grids on desktop

## ♿ Accessibility

### Color Contrast
- All text meets WCAG AA standards (4.5:1 ratio minimum)
- Important text uses higher contrast ratios
- Never rely on color alone to convey information

### Interactive Elements
- Minimum 44px touch targets on mobile
- Clear focus indicators with `focus:` states
- Proper ARIA labels and roles
- Keyboard navigation support

## 🎨 Custom Scrollbars

```css
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #1e293b; /* dark-800 */
}

::-webkit-scrollbar-thumb {
  background: #475569; /* dark-600 */
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #64748b; /* dark-500 */
}
```

## 🌟 Best Practices

### Do's
✅ Use the glass effect for elevated surfaces  
✅ Apply consistent spacing using the scale  
✅ Use gradient text for important headings  
✅ Add hover effects to interactive elements  
✅ Maintain consistent border radius (rounded-xl for cards)  
✅ Use semantic color meanings (green=success, red=error)  

### Don'ts
❌ Mix different opacity levels inconsistently  
❌ Use bright colors on dark backgrounds without proper contrast  
❌ Forget hover states on interactive elements  
❌ Use too many different font sizes in one component  
❌ Apply glow effects to non-interactive elements  
❌ Use sharp corners on modern components  

## 🔄 Component States

### Loading States
- Use the custom LoadingSpinner component
- Show skeleton states for content placeholders
- Provide meaningful loading messages

### Error States
- Use red accent color for errors
- Provide clear error messages
- Include retry actions when appropriate

### Empty States
- Use neutral colors and icons
- Provide helpful suggestions
- Include call-to-action buttons

## 📋 Implementation Checklist

When creating new components:

- [ ] Use semantic HTML elements
- [ ] Apply consistent spacing
- [ ] Include hover and focus states  
- [ ] Test on mobile and desktop
- [ ] Verify color contrast
- [ ] Add proper animations
- [ ] Include loading states
- [ ] Test keyboard navigation
- [ ] Add ARIA labels where needed
- [ ] Follow the established patterns

---

*This style guide ensures consistency across the StartupScout platform and maintains the premium, modern aesthetic that users expect from a cutting-edge AI-powered startup discovery tool.*