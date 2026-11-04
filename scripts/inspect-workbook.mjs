import XLSX from 'xlsx';
const wb = XLSX.readFile('Master DB CSD Updated finall.xlsx');
const ws = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log('TOTAL_ROWS=' + rows.length);
for (let i = 0; i < Math.min(rows.length, 8); i++) {
  console.log('ROW_' + i + ':', JSON.stringify(rows[i]));
}
