import XLSX from 'xlsx';
const workbook = XLSX.readFile('Master DB CSD Updated finall.xlsx');
const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '', raw: false });
for (let i = 12; i <= 17; i++) {
  console.log('ROW_' + (i + 1) + ':');
  console.log(JSON.stringify(rows[i], null, 2));
}
