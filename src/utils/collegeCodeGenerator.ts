/**
 * Generates a college code from institution name and year established
 * Example: "Rajarambapu Institute of Technology" + "1855" = "rit1855"
 */

export function generateCollegeCode(institutionName: string, yearEstablished: string | number): string {
  if (!institutionName || !yearEstablished) {
    throw new Error('Institution name and year established are required');
  }

  // Clean and normalize the institution name
  const cleanName = institutionName
    .toLowerCase()
    .trim()
    .replace(/[^a-z\s]/g, '') // Remove special characters except spaces
    .replace(/\s+/g, ' '); // Replace multiple spaces with single space

  // Split into words and filter out common words
  const words = cleanName.split(' ');
  const commonWords = ['of', 'the', 'and', 'in', 'at', 'for', 'with', 'by', 'a', 'an'];
  
  const filteredWords = words.filter(word => 
    word.length > 0 && !commonWords.includes(word)
  );

  // Take first letter of each word
  const initials = filteredWords.map(word => word.charAt(0)).join('');

  // Clean year (remove non-digits) - convert to string first
  const cleanYear = yearEstablished.toString().replace(/\D/g, '');

  // Combine initials + year
  const collegeCode = `${initials}${cleanYear}`;

  return collegeCode;
}

/**
 * Examples of college code generation:
 * "Rajarambapu Institute of Technology" + "1855" = "rit1855"
 * "National Institute of Technology" + "1961" = "nit1961"
 * "Indian Institute of Technology" + "1951" = "iit1951"
 * "Delhi Technological University" + "1941" = "dtu1941"
 * "Birla Institute of Technology" + "1955" = "bit1955"
 */

export function validateCollegeCode(collegeCode: string): boolean {
  // College code should be 3-6 letters followed by 4 digits
  const pattern = /^[a-z]{3,6}\d{4}$/;
  return pattern.test(collegeCode.toLowerCase());
}

export function extractCollegeCodeFromTableName(tableName: string): string | null {
  // Extract college code from table names like "rit1855_students" or "nit1961"
  const match = tableName.match(/^([a-z]+\d{4})/);
  return match ? match[1] : null;
}
