import fs from 'fs';
import path from 'path';

function findJSXFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findJSXFiles(fullPath, fileList);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const srcDir = path.resolve('./src');
const files = findJSXFiles(srcDir);
let missing = 0;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  // Regex to match: import Something from "../path/to/image.png"
  const importRegex = /import\s+.*?\s+from\s+['"](.*?\.(png|jpe?g|svg|gif|webp))['"]/gi;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const imgPath = match[1];
    const absoluteImgPath = path.resolve(path.dirname(file), imgPath);
    if (!fs.existsSync(absoluteImgPath)) {
      console.log(`MISSING: ${imgPath} in ${file}`);
      missing++;
    }
  }
}

if (missing === 0) console.log("ALL_OK");
