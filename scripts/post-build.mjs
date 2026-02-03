import { writeFileSync } from 'fs';
import { join } from 'path';

// Create an empty logs JSON file in the build output
// This serves as the initial data file that can be replaced/updated
const distDir = join(process.cwd(), 'dist');
const initialData = {
  settings: {
    milkTypes: ['Cow', 'Goat', 'Soy', 'Almond', 'Formula'],
    babyName: 'Baby',
  },
  logs: [],
};

writeFileSync(join(distDir, 'data.json'), JSON.stringify(initialData, null, 2));
console.log('Created data.json in dist/');
