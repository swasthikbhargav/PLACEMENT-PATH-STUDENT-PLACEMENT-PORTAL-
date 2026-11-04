import XLSX from 'xlsx';

const filePath = 'Master DB CSD Updated finall.xlsx';
const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });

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

let valid = 0;
let missing = 0;
const seen = new Set();
for (let i = 0; i < rows.length; i++) {
  const row = rows[i];
  const regNo = normalize(pick(row, ['REGISTER NUMBER', 'REG NUMBER', 'REGISTER NO', 'REGNO', 'REGISTRATION NUMBER', 'Register Number']));
  const name = normalize(pick(row, ['STUDENTNAME', 'STUDENT NAME', 'NAME', 'Full Name']));
  const email = normalize(pick(row, ['EMAILID', 'EMAIL ID', 'EMAIL', 'COLLEGE EMAIL', 'PERSONAL EMAIL ID']));
  const dept = normalize(pick(row, ['BRANCH', 'DEPARTMENT', 'DEPT', 'Branch', 'Department']));
  if (!regNo || !name || !email) {
    missing += 1;
    if (i < 10) console.log('MISSING', i, { regNo, name, email, dept });
    continue;
  }
  const key = `${regNo}|${email}`.toLowerCase();
  if (seen.has(key)) continue;
  seen.add(key);
  valid += 1;
}
console.log('TOTAL_ROWS=' + rows.length);
console.log('VALID_COUNT=' + valid);
console.log('MISSING_COUNT=' + missing);
console.log('UNIQUE_EMAILS=' + seen.size);
