const fs = require('fs');

const files = [
  'src/features/animals/AnimalForm.tsx',
  'src/features/adoptions/AdoptionList.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // AdoptionList replacements
  content = content.replace(/<form onSubmit={handleSubmit} className="p-1">/g, '<form onSubmit={handleSubmit} className="space-y-4 py-2">');
  content = content.replace(/<div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5 animate-in fade-in slide-in-from-right-4 duration-300">/g, '<div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">');
  content = content.replace(/<div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">/g, '<div className="grid grid-cols-1 md:grid-cols-2 gap-4">');
  content = content.replace(/<div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-100">/g, '<div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-4 mt-2 border-t border-[var(--border)]">');
  content = content.replace(/<div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-3 border-t border-slate-100 mt-2">/g, '<div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-4 mt-2 border-t border-[var(--border)]">');
  
  // AnimalForm replacements
  content = content.replace(/<form onSubmit={handleSubmit} className="space-y-10">/g, '<form onSubmit={handleSubmit} className="space-y-8">');
  content = content.replace(/<div className="grid grid-cols-1 md:grid-cols-2 gap-6">/g, '<div className="grid grid-cols-1 md:grid-cols-2 gap-4">');
  content = content.replace(/<div className="grid grid-cols-1 gap-6">/g, '<div className="grid grid-cols-1 gap-4">');
  content = content.replace(/<div className="flex justify-end gap-4 pt-8 border-t border-\\[#E5E5E0\\] mt-10">/g, '<div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)] mt-4">');
  
  // Minor margin fixes to match standard styling
  content = content.replace(/mb-5/g, 'mb-4');
  content = content.replace(/mb-6/g, 'mb-4');

  fs.writeFileSync(file, content);
  console.log("Updated", file);
});
