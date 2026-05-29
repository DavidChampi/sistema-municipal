const fs = require('fs');

const files = [
  'src/features/users/UserList.tsx',
  'src/features/campaigns/CampaignList.tsx',
  'src/features/strayAnimals/StrayAnimalList.tsx',
  'src/features/posts/PostList.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Unified Form Container
  content = content.replace(/<form onSubmit={handleCreate} className="space-y-5 mt-2">/g, '<form onSubmit={handleCreate} className="space-y-4 py-2">');
  content = content.replace(/<form onSubmit={handleSubmit} className="p-1 animate-in fade-in slide-in-from-right-4 duration-300">/g, '<form onSubmit={handleSubmit} className="space-y-4 py-2 animate-in fade-in slide-in-from-right-4 duration-300">');
  content = content.replace(/<form onSubmit={handleSubmit} className="flex flex-col gap-3">/g, '<form onSubmit={handleSubmit} className="space-y-4 py-2">');

  // Unified Grids
  content = content.replace(/className="grid grid-cols-1 sm:grid-cols-2 gap-4"/g, 'className="grid grid-cols-1 md:grid-cols-2 gap-4"');
  content = content.replace(/<div className="grid grid-cols-3 gap-3 mb-3">/g, '<div className="grid grid-cols-1 md:grid-cols-3 gap-4">');
  content = content.replace(/<div className="flex gap-3">/g, '<div className="grid grid-cols-1 md:grid-cols-2 gap-4">');
  content = content.replace(/<div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">/g, '<div className="grid grid-cols-1 md:grid-cols-2 gap-4">');

  // Unified Footers
  content = content.replace(/<div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 16, borderTop: '1px solid var\\(--border\\)' }}>/g, '<div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">');
  content = content.replace(/<div className="flex justify-end gap-3 border-t border-\\[#E5E5E0\\] pt-4">/g, '<div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">');
  content = content.replace(/<div className="flex justify-end gap-2 mt-2">/g, '<div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)] mt-2">');
  content = content.replace(/<div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-5">/g, '<div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)] mt-2">');

  // Remove unnecessary margins inside stray form
  content = content.replace(/className="mb-4"/g, 'className=""');
  content = content.replace(/className="mb-3"/g, 'className=""');

  fs.writeFileSync(file, content);
  console.log("Updated", file);
});
