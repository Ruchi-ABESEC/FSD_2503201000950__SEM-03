const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'sample.txt');

try {
  // 1. CREATE - Create a new file and write initial content
  fs.writeFileSync(filePath, 'Hello! This is the initial content.\n', 'utf8');
  console.log('1. [CREATE] File created successfully.');

  // 2. READ - Read the content of the file
  let data = fs.readFileSync(filePath, 'utf8');
  console.log('2. [READ] File content:');
  console.log(data.trim());

  // 3. UPDATE - Append new content to the file
  fs.appendFileSync(filePath, 'This line was added during the UPDATE operation.\n', 'utf8');
  console.log('3. [UPDATE] File updated successfully.');

  // Read again to verify the update
  data = fs.readFileSync(filePath, 'utf8');
  console.log('   [READ AFTER UPDATE] Updated file content:');
  console.log(data.trim());

  // 4. DELETE - Remove the file
  fs.unlinkSync(filePath);
  console.log('4. [DELETE] File deleted successfully.');
} catch (err) {
  console.error('Error performing file operation:', err.message);
}
