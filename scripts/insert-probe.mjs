import XLSX from 'xlsx';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from '../server/models.js';

dotenv.config();

const defaultPassword = process.env.SEED_PASSWORD || 'Placement@123';
const workbook = XLSX.readFile('Master DB CSD Updated finall.xlsx');
const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '', raw: false });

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
  const map = {'CSE': 'CSE', 'CSD': 'CSD', 'AIML': 'AIML', 'AI&ML': 'AIML', 'AIDS': 'AIDS', 'IT': 'IT', 'EEE': 'EEE', 'ECE': 'ECE'};
  return map[v] || 'CSD';
};

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placement_path');
console.log('connected');
await User.deleteMany({});

let success = 0;
let failed = 0;
let seen = new Set();
for (let i = 1; i < rows.length; i++) {
  const row = rows[i];
  const regNo = normalize(pick(row, ['REGISTER NUMBER', 'REG NUMBER', 'REGISTER NO', 'REGNO', 'REGISTRATION NUMBER', 'Register Number'])) || '';
  const name = normalize(pick(row, ['STUDENTNAME', 'STUDENT NAME', 'NAME', 'Full Name'])) || '';
  const emailField = pick(row, ['EMAILID', 'EMAIL ID', 'EMAIL', 'COLLEGE EMAIL', 'PERSONAL EMAIL ID']);
  const email = normalize(emailField || '').toLowerCase();
  const department = toDepartment(pick(row, ['BRANCH', 'DEPARTMENT', 'DEPT', 'Branch', 'Department'])) || 'CSD';
  if (!regNo || !name || !email) {
    console.log('SKIP row', i + 1, { regNo, name, email, department });
    continue;
  }
  const key = `${regNo}|${email}`;
  if (seen.has(key)) {
    console.log('DUP row', i + 1, key);
    continue;
  }
  seen.add(key);
  try {
    await User.create({
      regNo,
      name,
      email,
      password: await bcrypt.hash(defaultPassword, 12),
      department,
      branch: normalize(pick(row, ['Degree', 'BRANCH', 'DEGREE'])) || department,
      section: normalize(pick(row, ['SECTION', 'Section'])) || '',
      batch: normalize(pick(row, ['BATCH', 'Batch'])) || '2027',
      cgpa: cleanNumber(pick(row, ['UG CGPA', 'CGPA', 'UGCGPA'])),
      backlogs: cleanNumber(pick(row, ['Standing arrears count', 'ARREARHISTORY', 'BACKLOGS', 'ACTIVE BACKLOGS'])) ?? 0,
      phone: normalize(pick(row, ['PHONE', 'Mobile', 'MOBILE', 'Phone'])) || '',
      tenthPercentage: cleanNumber(pick(row, ['SSLC%', 'SSLC PERCENTAGE', '10TH PERCENTAGE', '10TH %', 'TENTH PERCENTAGE'])),
      twelfthPercentage: cleanNumber(pick(row, ['HSC%', 'HSC PERCENTAGE', '12TH PERCENTAGE', '12TH %', 'DIPLOMA%', 'DIPLOMA PERCENTAGE'])),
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
    });
    success += 1;
    if (success % 10 === 0) console.log('SUCCESS_SO_FAR=' + success);
  } catch (error) {
    failed += 1;
    console.log('FAILED row', i + 1, key, error.message);
    break;
  }
}
console.log('TOTAL_SUCCESS=' + success);
console.log('TOTAL_FAILED=' + failed);
await mongoose.disconnect();
