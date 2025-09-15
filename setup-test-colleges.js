// Script to add test college codes to the premium_institutions table
// Run this in your browser console or create an API endpoint

const testColleges = [
  {
    institution_code: 'mit',
    institution_name: 'Massachusetts Institute of Technology',
    status: 'active',
    created_at: new Date().toISOString()
  },
  {
    institution_code: 'stanford',
    institution_name: 'Stanford University',
    status: 'active',
    created_at: new Date().toISOString()
  },
  {
    institution_code: 'harvard',
    institution_name: 'Harvard University',
    status: 'active',
    created_at: new Date().toISOString()
  },
  {
    institution_code: 'iit',
    institution_name: 'Indian Institute of Technology',
    status: 'active',
    created_at: new Date().toISOString()
  },
  {
    institution_code: 'test123',
    institution_name: 'Test College',
    status: 'active',
    created_at: new Date().toISOString()
  }
];

// Instructions:
// 1. Go to your Supabase dashboard
// 2. Open the SQL Editor
// 3. Run this SQL query to create the table and insert test data:

const sqlQuery = `
-- Create premium_institutions table if it doesn't exist
CREATE TABLE IF NOT EXISTS premium_institutions (
  id SERIAL PRIMARY KEY,
  institution_code VARCHAR(50) UNIQUE NOT NULL,
  institution_name VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  table_name VARCHAR(100), -- For dynamic table creation
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert test data
INSERT INTO premium_institutions (institution_code, institution_name, status, table_name) VALUES
  ('mit', 'Massachusetts Institute of Technology', 'active', 'mit'),
  ('stanford', 'Stanford University', 'active', 'stanford'),
  ('harvard', 'Harvard University', 'active', 'harvard'),
  ('iit', 'Indian Institute of Technology', 'active', 'iit'),
  ('test123', 'Test College', 'active', 'test123')
ON CONFLICT (institution_code) DO NOTHING;

-- Create corresponding tables for each institution
CREATE TABLE IF NOT EXISTS mit (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(50),
  student_name VARCHAR(255),
  teacher_id VARCHAR(50),
  teacher_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  department VARCHAR(100),
  year_of_study INTEGER,
  institution_name VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  status VARCHAR(20) DEFAULT 'active',
  registration_date TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stanford (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(50),
  student_name VARCHAR(255),
  teacher_id VARCHAR(50),
  teacher_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  department VARCHAR(100),
  year_of_study INTEGER,
  institution_name VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  status VARCHAR(20) DEFAULT 'active',
  registration_date TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS harvard (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(50),
  student_name VARCHAR(255),
  teacher_id VARCHAR(50),
  teacher_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  department VARCHAR(100),
  year_of_study INTEGER,
  institution_name VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  status VARCHAR(20) DEFAULT 'active',
  registration_date TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS iit (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(50),
  student_name VARCHAR(255),
  teacher_id VARCHAR(50),
  teacher_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  department VARCHAR(100),
  year_of_study INTEGER,
  institution_name VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  status VARCHAR(20) DEFAULT 'active',
  registration_date TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test123 (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(50),
  student_name VARCHAR(255),
  teacher_id VARCHAR(50),
  teacher_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  department VARCHAR(100),
  year_of_study INTEGER,
  institution_name VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  status VARCHAR(20) DEFAULT 'active',
  registration_date TIMESTAMP DEFAULT NOW()
);
`;

console.log('Copy and paste this SQL into your Supabase SQL Editor:');
console.log(sqlQuery);