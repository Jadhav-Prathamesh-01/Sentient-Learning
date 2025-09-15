// Test script to demonstrate college code generation
const { generateCollegeCode } = require('./src/utils/collegeCodeGenerator.ts');

console.log('=== College Code Generation Test ===\n');

const testCases = [
  { name: 'Rajarambapu Institute of Technology', year: '1855' },
  { name: 'National Institute of Technology', year: '1961' },
  { name: 'Indian Institute of Technology', year: '1951' },
  { name: 'Delhi Technological University', year: '1941' },
  { name: 'Birla Institute of Technology', year: '1955' },
  { name: 'Massachusetts Institute of Technology', year: '1861' },
  { name: 'Stanford University', year: '1885' },
  { name: 'Harvard University', year: '1636' }
];

testCases.forEach(testCase => {
  try {
    const code = generateCollegeCode(testCase.name, testCase.year);
    console.log(`"${testCase.name}" + "${testCase.year}" = "${code}"`);
  } catch (error) {
    console.log(`Error for "${testCase.name}": ${error.message}`);
  }
});

console.log('\n=== Expected Results ===');
console.log('Rajarambapu Institute of Technology + 1855 = rit1855');
console.log('National Institute of Technology + 1961 = nit1961');
console.log('Indian Institute of Technology + 1951 = iit1951');
console.log('Delhi Technological University + 1941 = dtu1941');
console.log('Birla Institute of Technology + 1955 = bit1955');
console.log('Massachusetts Institute of Technology + 1861 = mit1861');
console.log('Stanford University + 1885 = su1885');
console.log('Harvard University + 1636 = hu1636');
