const fs = require('fs');
const path = require('path');

const outDir = 'travel-app/public/placeholders';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const placeholders = [
  { name: 'hotel', label: 'Hotel & Stays', icon: '🏨', gradient: ['#1e3a8a', '#3b82f6'] },
  { name: 'tour', label: 'Tour & Activity', icon: '🎯', gradient: ['#7c2d12', '#ea580c'] },
  { name: 'package', label: 'Holiday Package', icon: '🌴', gradient: ['#065f46', '#10b981'] },
  { name: 'transfer', label: 'Airport Transfer', icon: '🚖', gradient: ['#78350f', '#d97706'] },
  { name: 'visa', label: 'Global eVisa', icon: '🛂', gradient: ['#1e1b4b', '#6366f1'] },
  { name: 'restaurant', label: 'Dining & Pure Veg', icon: '🍽️', gradient: ['#831843', '#ec4899'] },
  { name: 'flight', label: 'Flight Offer', icon: '✈️', gradient: ['#0c4a6e', '#0284c7'] },
  { name: 'cruise', label: 'Luxury Cruise', icon: '🚢', gradient: ['#164e63', '#06b6d4'] },
  { name: 'car-rental', label: 'Car Rental', icon: '🚗', gradient: ['#312e81', '#4f46e5'] },
  { name: 'default', label: 'Travel Experience', icon: '🌍', gradient: ['#1e293b', '#64748b'] }
];

placeholders.forEach(p => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.gradient[0]}" />
      <stop offset="100%" stop-color="${p.gradient[1]}" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#grad)" />
  <circle cx="400" cy="270" r="80" fill="rgba(255,255,255,0.12)" />
  <text x="400" y="295" font-size="64" text-anchor="middle">${p.icon}</text>
  <text x="400" y="400" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="28" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="0.5">${p.label}</text>
  <text x="400" y="435" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="16" fill="rgba(255,255,255,0.7)" text-anchor="middle">Official Verified Destination</text>
</svg>`;
  fs.writeFileSync(path.join(outDir, `${p.name}.svg`), svg, 'utf-8');
});

console.log('Created 10 clean module SVG placeholders in public/placeholders/');

