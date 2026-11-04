export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export function registrationFilename(name) { return (name || 'drive').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0,70) + '-registrations.xlsx'; }
export async function registrationWorkbook(rows, company) {
  const {default: ExcelJS} = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'PlacementPath';
  workbook.subject = `Registered students — ${company}`;
  const sheet = workbook.addWorksheet('Registrations', {views:[{state:'frozen',ySplit:1}]});
  sheet.columns = [
    {header:'Name',key:'name',width:28},
    {header:'Register number',key:'regNo',width:23},
    {header:'Email',key:'email',width:38},
        {header:'Department',key:'department',width:22},
    {header:'Branch',key:'branch',width:22},
    {header:'Section',key:'section',width:22},
    {header:'CGPA',key:'cgpa',width:22},
    {header:'10th marks (%)',key:'tenthPercentage',width:22},
    {header:'12th marks (%)',key:'twelfthPercentage',width:22},
    {header:'Current stage',key:'status',width:20},
    {header:'Eliminated status',key:'eliminated',width:20},{header:'Demo record',key:'demo',width:18}
  ];
  rows.forEach(row => sheet.addRow({...row,regNo:String(row.regNo)}));
  sheet.getColumn('regNo').numFmt = '@';
  sheet.getRow(1).height = 28;
  sheet.getRow(1).eachCell(cell => {cell.font={bold:true,color:{argb:'FFFFFFFF'}};cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF6840B2'}};});
  sheet.autoFilter = {from:'A1',to:`L${Math.max(1,rows.length + 1)}`};
  return workbook.xlsx.writeBuffer();
}
