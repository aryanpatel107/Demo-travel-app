import fs from 'fs';
import path from 'path';

// 1. app/page.tsx
{
  const p = path.resolve('travel-app', 'app', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  // Add pb-20 sm:pb-28 to main container
  code = code.replace(
    '<div className="relative min-h-screen w-full bg-slate-50 font-body text-slate-900">',
    '<div className="relative min-h-screen w-full bg-slate-50 font-body text-slate-900 pb-20 sm:pb-28">'
  );

  // Upgrade Cruise Search input heights
  code = code.replace(
    'placeholder="Dubai Marina, Singapore, Halong..."\n                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"',
    'placeholder="Dubai Marina, Singapore, Halong..."\n                      className="w-full h-12 sm:h-14 rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"'
  );

  code = code.replace(
    'onChange={(e) => setCruiseMonth(e.target.value)}\n                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"',
    'onChange={(e) => setCruiseMonth(e.target.value)}\n                      className="w-full h-12 sm:h-14 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"'
  );

  code = code.replace(
    'onChange={(e) => setCruiseNights(e.target.value)}\n                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"',
    'onChange={(e) => setCruiseNights(e.target.value)}\n                      className="w-full h-12 sm:h-14 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"'
  );

  code = code.replace(
    'onChange={(e) => setCruiseGuests(e.target.value)}\n                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"',
    'onChange={(e) => setCruiseGuests(e.target.value)}\n                      className="w-full h-12 sm:h-14 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"'
  );

  code = code.replace(
    'className="w-full rounded-xl py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition-all hover:scale-102 flex items-center justify-center gap-1.5 min-h-11"',
    'className="w-full h-12 sm:h-14 rounded-xl py-3 text-sm font-bold text-white shadow-md transition-all hover:scale-102 flex items-center justify-center gap-1.5"'
  );

  fs.writeFileSync(p, code, 'utf8');
  console.log('Updated app/page.tsx with bottom padding and cruise search input heights');
}

// 2. components/home/GujjuModuleSections.tsx
{
  const p = path.resolve('travel-app', 'components', 'home', 'GujjuModuleSections.tsx');
  let code = fs.readFileSync(p, 'utf8');

  // Replace all <div className="space-y-12"> with <div className="space-y-12 pb-16 sm:pb-20">
  code = code.replaceAll('<div className="space-y-12">', '<div className="space-y-12 pb-16 sm:pb-20">');

  // Standardize 2-line title clamps
  code = code.replaceAll('line-clamp-2 min-h-[2.5rem]', 'line-clamp-2 min-h-[2.75rem]');
  code = code.replaceAll('line-clamp-2 min-h-[3rem]', 'line-clamp-2 min-h-[2.75rem]');

  fs.writeFileSync(p, code, 'utf8');
  console.log('Updated GujjuModuleSections.tsx with bottom clearance and line-clamp-2 min-h-[2.75rem]');
}

