const fs = require('fs');

// AnimalForm.tsx
let file = 'src/features/animals/AnimalForm.tsx';
if (fs.existsSync(file)) {
  let content = fs.readFileSync(file, 'utf8');
  // Currently AnimalForm uses a generic handleChange: 
  // const handleChange = (e) => { const { name, value } = e.target; setForm(prev => ({ ...prev, [name]: value })); };
  // We need to modify this generic handleChange function.
  content = content.replace(
    /const handleChange = \(e: React.ChangeEvent<HTMLInputElement \| HTMLSelectElement \| HTMLTextAreaElement>\) => \{\n\s*const \{ name, value \} = e.target;\n\s*setForm\(prev => \(\{ \.\.\.prev, \[name\]: value \}\)\);\n\s*\};/g,
    `const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const upperFields = ['name', 'color', 'distinctive_features', 'notes', 'approximate_age'];
    const finalValue = upperFields.includes(name) ? value.toUpperCase() : value;
    setForm(prev => ({ ...prev, [name]: finalValue }));
  };`
  );
  // Also try replacing it if it doesn't match the exact formatting above
  content = content.replace(
    /const handleChange = \(e: React\.ChangeEvent<any>\) => {\n\s*const { name, value } = e\.target;\n\s*setForm\(prev => \({ \.\.\.prev, \[name\]: value }\)\);\n\s*};/,
    `const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    const upperFields = ['name', 'color', 'distinctive_features', 'notes', 'approximate_age'];
    const finalValue = upperFields.includes(name) ? value.toUpperCase() : value;
    setForm(prev => ({ ...prev, [name]: finalValue }));
  };`
  );
  
  // Just in case it's a simpler one
  content = content.replace(
    /const handleChange = \(e: any\) => \{\n    const \{ name, value \} = e.target;\n    setForm\(f => \(\{ \.\.\.f, \[name\]: value \}\)\);\n  \};/,
    `const handleChange = (e: any) => {
    const { name, value } = e.target;
    const upperFields = ['name', 'color', 'distinctive_features', 'notes', 'approximate_age'];
    const finalValue = upperFields.includes(name) ? value.toUpperCase() : value;
    setForm(f => ({ ...f, [name]: finalValue }));
  };`
  );

  fs.writeFileSync(file, content);
}

// CampaignList.tsx
file = 'src/features/campaigns/CampaignList.tsx';
if (fs.existsSync(file)) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, title: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, title: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, location: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, location: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, target_audience: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, target_audience: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, description: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, description: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, requirements: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, requirements: e.target.value.toUpperCase() }))}');
  fs.writeFileSync(file, content);
}

// StrayAnimalList.tsx
file = 'src/features/strayAnimals/StrayAnimalList.tsx';
if (fs.existsSync(file)) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, location: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, location: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, color: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, color: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, health_condition: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, health_condition: e.target.value.toUpperCase() }))}');
  content = content.replace(/onChange=\{e => setForm\(f => \(\{ \.\.\.f, description: e.target.value \}\)\)\}/g, 'onChange={e => setForm(f => ({ ...f, description: e.target.value.toUpperCase() }))}');
  fs.writeFileSync(file, content);
}
