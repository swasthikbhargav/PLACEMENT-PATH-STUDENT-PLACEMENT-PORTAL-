import XLSX from 'xlsx';

const workbook = XLSX.readFile('Master DB CSD Updated finall.xlsx');
const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '', raw: false });

const normalize = (value) => (value === undefined || value === null ? '' : String(value).trim());
const normalizeKey = (value) => normalize(value).replace(/[^a-z0-9]/gi, '').toLowerCase();
const pick = (row, candidates) => {
  for (const candidate of candidates) {
    const exact = row[candidate];
    if (exact !== undefined && exact !== null && String(exact).trim() !== '') return exact;
    const key = normalizeKey(candidate);
    const match = Object.keys(row).find((k) => normalizeKey(k) === key);
    if (match !== undefined) {
      const value = row[match];
      if (value !== undefined && value !== null && String(value).trim() !== '') return value;
    }
  }
  return '';
};

const seenReg = new Map();
const seenEmail = new Map();
const duplicates = [];
for (let i = 1; i < rows.length; i++) {
  const row = rows[i];
  const regNo = normalize(pick(row, ['REGISTER NUMBER', 'REG NUMBER', 'REGISTER NO', 'REGNO', 'REGISTRATION NUMBER', 'Register Number']));
  const email = normalize(pick(row, ['EMAILID', 'EMAIL ID', 'EMAIL', 'COLLEGE EMAIL', 'PERSONAL EMAIL ID'])).toLowerCase();
  if (!regNo || !email) continue;
  if (seenReg.has(regNo)) duplicates.push({ type: 'reg', regNo, row: i + 1, prev: seenReg.get(regNo) });
  else seenReg.set(regNo, i + 1);
  if (seenEmail.has(email)) duplicates.push({ type: 'email', email, row: i + 1, prev: seenEmail.get(email) });
  else seenEmail.set(email, i + 1);
}
console.log('DUPLICATE_REGS=' + duplicates.filter(d => d.type === 'reg').length);
console.log('DUPLICATE_EMAILS=' + duplicates.filter(d => d.type === 'email').length);
if (duplicates.length) console.log(JSON.stringify(duplicates.slice(0, 20), null, 2));
