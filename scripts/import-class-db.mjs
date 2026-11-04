import XLSX from 'xlsx';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User, Application } from '../server/models.js';

dotenv.config();

const filePath = process.argv[2] || 'Master DB CSD Updated finall.xlsx';
const defaultPassword = process.env.SEED_PASSWORD || 'Placement@123';

const normalize = (value) => {
  if (value === undefined || value === null) return '';
  return String(value).trim();
};

const normalizeKey = (value) => normalize(value).replace(/[^a-z0-9]/gi, '').toLowerCase();
const pick = (row, candidates) => {
  for (const candidate of candidates) {
    const exact = row[candidate];
    if (exact !== undefined && exact !== null && String(exact).trim() !== '') return exact;
    const candidateKey = normalizeKey(candidate);
    const match = Object.keys(row).find((key) => normalizeKey(key) === candidateKey);
    if (match !== undefined) {
      const value = row[match];
      if (value !== undefined && value !== null && String(value).trim() !== '') return value;
    }
  }
  return '';
};

const cleanNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(String(value).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : null;
};

const toDepartment = (value) => {
  const v = normalize(value).toUpperCase();
  const map = {
    'CSE': 'CSE',
    'CSD': 'CSD',
    'AIML': 'AIML',
    'AI&ML': 'AIML',
    'AIDS': 'AIDS',
    'IT': 'IT',
    'EEE': 'EEE',
    'ECE': 'ECE',
  };
  return map[v] || 'CSD';
};

const toRole = (value) => normalize(value).toLowerCase() === 'admin' ? 'admin' : 'student';

const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });

if (!rows.length) {
  throw new Error(`No rows found in ${filePath}`);
}

console.log('Rows found:', rows.length);
console.log('Sample headers:', Object.keys(rows[0]).slice(0, 20));

const headerMap = Object.keys(rows[0]).reduce((acc, key) => {
  const k = normalize(key).toLowerCase();
  acc[k] = key;
  return acc;
}, {});

const recordFromRow = async (row) => {
  const regNo = normalize(pick(row, ['REGISTER NUMBER', 'REG NUMBER', 'REGISTER NO', 'REGNO', 'REGISTRATION NUMBER', 'Register Number'])) || '';
  const name = normalize(pick(row, ['STUDENTNAME', 'STUDENT NAME', 'NAME', 'Full Name'])) || '';
  const emailField = pick(row, ['EMAILID', 'EMAIL ID', 'EMAIL', 'COLLEGE EMAIL', 'PERSONAL EMAIL ID']);
  const email = normalize(emailField || '');
  const department = toDepartment(pick(row, ['BRANCH', 'DEPARTMENT', 'DEPT', 'Branch', 'Department'])) || 'CSD';
  const branch = normalize(pick(row, ['Degree', 'BRANCH', 'DEGREE'])) || department;
  const section = normalize(pick(row, ['SECTION', 'Section'])) || '';
  const batch = normalize(pick(row, ['BATCH', 'Batch'])) || '2027';
  const cgpa = cleanNumber(pick(row, ['UG CGPA', 'CGPA', 'UGCGPA']));
  const backlogValue = pick(row, ['Standing arrears count', 'ARREARHISTORY', 'BACKLOGS', 'ACTIVE BACKLOGS']);
  const backlogs = cleanNumber(backlogValue);
  const phone = normalize(pick(row, ['PHONE', 'Mobile', 'MOBILE', 'Phone'])) || '';
  const tenth = cleanNumber(pick(row, ['SSLC%', 'SSLC PERCENTAGE', '10TH PERCENTAGE', '10TH %', 'TENTH PERCENTAGE']));
  const twelfth = cleanNumber(pick(row, ['HSC%', 'HSC PERCENTAGE', '12TH PERCENTAGE', '12TH %', 'DIPLOMA%', 'DIPLOMA PERCENTAGE']));

  if (!regNo || !name || !email) return null;

  return {
    regNo,
    name,
    email: email.toLowerCase(),
    password: await bcrypt.hash(defaultPassword, 12),
    department,
    branch,
    section,
    batch,
    cgpa,
    backlogs: backlogs == null ? 0 : Math.max(0, Number(backlogs)),
    phone,
    tenthPercentage: tenth,
    twelfthPercentage: twelfth,
    role: 'student',
    skills: [],
    certifications: '',
    projects: '',
    internships: '',
    completed: [],
    onboarded: false,
    results: [],
    progress: {},
    analysis: null,
  };
};

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placement_path');
console.log('Connected to MongoDB');

await Application.deleteMany({});
await User.deleteMany({});

const records = [];
const seen = new Set();
const seenRegNos = new Set();
for (const row of rows) {
  const student = await recordFromRow(row);
  if (!student) continue;
  const key = `${student.regNo}|${student.email}`;
  if (seen.has(key) || seenRegNos.has(student.regNo)) {
    console.log('Skipping duplicate student record:', student.regNo, student.email);
    continue;
  }
  seen.add(key);
  seenRegNos.add(student.regNo);
  records.push(student);
}

console.log('Valid students parsed:', records.length);

for (const student of records) {
  await User.create(student);
}

const adminHash = await bcrypt.hash(defaultPassword, 12);
await User.findOneAndUpdate(
  { email: 'admin@placement.edu' },
  { $setOnInsert: { name: 'Priya Raman', email: 'admin@placement.edu', password: adminHash, role: 'admin', department: 'Placement Cell', batch: '2027' } },
  { upsert: true, new: true }
);

console.log('Imported students:', records.length);
console.log('Default password for all students:', defaultPassword);
console.log('Admin account restored:', 'admin@placement.edu');

await mongoose.disconnect();
