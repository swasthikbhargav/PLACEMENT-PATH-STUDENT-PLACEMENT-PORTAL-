import XLSX from 'xlsx';
const p = 'C:/Users/shiva317/Documents/PLACEMENT PATH (STUDENT PLACEMENT PORTAL)/Master DB CSD Updated finall.xlsx';
const wb = XLSX.readFile(p);
console.log('SHEETS', wb.SheetNames);
const ws = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log('ROW_COUNT', rows.length);
for (const row of rows.slice(0, 12)) {
  console.log(JSON.stringify(row));
}
