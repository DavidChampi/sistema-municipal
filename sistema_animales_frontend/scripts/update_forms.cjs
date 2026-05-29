const fs = require('fs');

const files = [
  'src/features/campaigns/CampaignList.tsx',
  'src/features/adoptions/AdoptionList.tsx',
  'src/features/strayAnimals/StrayAnimalList.tsx',
  'src/features/posts/PostList.tsx',
  'src/features/animals/AnimalForm.tsx',
  'src/features/users/UserList.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log("Not found:", file);
    return;
  }
  
  let content = fs.readFileSync(file, 'utf8');
  
  // Replace inputs and selects and textareas
  // Using a less strict regex to capture all inline tailwind input/textarea/select classes
  content = content.replace(/className=\"w-full px-[^"]+\"/g, 'className=\"form-control\"');
  content = content.replace(/className=\"flex-1 px-4 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-\[var\(--moss-light\)\]\/20 focus:border-\[var\(--moss-light\)\] transition-all\"/g, 'className=\"form-control\"');
  
  // Replace labels
  content = content.replace(/className=\"block text-\[1[01]px\] font-black text-[^"]+ uppercase tracking-widest [^"]+\"/g, 'className=\"form-label\"');
  content = content.replace(/className=\"flex items-center gap-1.5 text-\[10px\] font-black uppercase tracking-widest text-[^"]+ mb-1(\.5)?\"/g, 'className=\"form-label\"');
  
  // Replace primary buttons
  content = content.replace(/className=\"w-full sm:w-auto px-6 py-2\.5 bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] text-white font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2\"/g, 'className=\"btn btn--primary w-full sm:w-auto\"');
  content = content.replace(/className=\"px-5 py-2 bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss\)\] text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center gap-2\"/g, 'className=\"btn btn--primary\"');
  content = content.replace(/className=\"px-8 py-3\.5 rounded-xl text-sm font-bold text-white bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] shadow-lg shadow-\[var\(--moss-dark\)\]\/20 transition-all flex items-center gap-2 disabled:opacity-70 hover:-translate-y-0\.5\"/g, 'className=\"btn btn--primary\"');
  content = content.replace(/className=\"px-4 py-2 bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] text-white text-sm font-semibold rounded-lg transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50\"/g, 'className=\"btn btn--primary\"');
  content = content.replace(/className=\"bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] text-white px-5 py-2\.5 rounded-xl text-sm font-bold shadow-sm transition-all hover:shadow-md hover:-translate-y-0\.5 flex items-center gap-2\"/g, 'className=\"btn btn--primary\"');
  content = content.replace(/className=\"bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] text-white w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors shadow-sm disabled:opacity-50\"/g, 'className=\"btn btn--primary w-10 h-10 p-0\"');
  content = content.replace(/className=\"flex-1 bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] text-white font-bold py-2 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-xs\"/g, 'className=\"btn btn--primary flex-1\"');
  content = content.replace(/className=\"w-full bg-\[var\(--moss-dark\)\] hover:bg-\[var\(--moss-dark\)\] text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-all\"/g, 'className=\"btn btn--primary w-full\"');
  
  // Replace secondary/cancel buttons
  content = content.replace(/className=\"w-full sm:w-auto px-6 py-2\.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors\"/g, 'className=\"btn btn--secondary w-full sm:w-auto\"');
  content = content.replace(/className=\"px-5 py-2 bg-\[#F5F5F0\] hover:bg-\[#E5E5E0\] text-\[#6B7280\] font-bold rounded-xl text-sm transition-colors\"/g, 'className=\"btn btn--secondary\"');
  content = content.replace(/className=\"px-8 py-3\.5 rounded-xl text-sm font-bold text-\[#6B7280\] bg-\[#F5F5F0\] hover:bg-\[#E5E5E0\] transition-colors\"/g, 'className=\"btn btn--secondary\"');
  content = content.replace(/className=\"px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors\"/g, 'className=\"btn btn--secondary\"');
  content = content.replace(/className=\"w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl shadow-sm transition-all\"/g, 'className=\"btn btn--secondary w-full\"');

  fs.writeFileSync(file, content);
  console.log("Updated", file);
});
