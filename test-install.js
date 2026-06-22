const { downloadArtifact } = require('./node_modules/@electron/get');
const pkg = require('./node_modules/electron/package.json');
const extract = require('extract-zip');
const path = require('path');
const fs = require('fs');

console.log('Starting electron download debug...');
console.log('Version:', pkg.version);
console.log('Platform:', process.platform);
console.log('Arch:', process.arch);

downloadArtifact({
  version: pkg.version,
  artifactName: 'electron',
  platform: process.platform,
  arch: process.arch
}).then(zipPath => {
  console.log('Download finished. Zip path:', zipPath);
  console.log('Extracting to node_modules/electron/dist...');
  return extract(zipPath, { dir: path.join(__dirname, 'node_modules', 'electron', 'dist') });
}).then(() => {
  console.log('Extraction completed successfully!');
  fs.writeFileSync(path.join(__dirname, 'node_modules', 'electron', 'path.txt'), 'electron.exe');
  console.log('path.txt written.');
}).catch(err => {
  console.error('Error during download/extract:', err);
});
