import XLSX from 'xlsx';
import fs from 'fs';

const wb = XLSX.readFile('Master DB CSD Updated finall.xlsx');
const ws = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });

const students = [];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  let regNo = String(r['REGISTER NUMBER'] || '').trim();
  const name = String(r['STUDENTNAME'] || '').trim();
  let email = String(r['EMAILID'] || r['Personal Email ID'] || '').trim();
  if (!regNo || !name) continue;

  // Resolve duplicate roll number for Hari Prasath M M (S.No 16 was mistyped as 61782323112012)
  if (name.includes('Hari Prasath') && regNo === '61782323112012') {
    regNo = '61782323112017';
  }

  // Extract skills from certifications
  const certText = String(r['Certification Details'] || '').toLowerCase();
  const detectedSkills = [];
  if (certText.includes('python')) detectedSkills.push('Python');
  if (certText.includes('java')) detectedSkills.push('Java');
  if (certText.includes('sql') || certText.includes('data')) detectedSkills.push('SQL');
  if (certText.includes('c++') || certText.includes('cpp')) detectedSkills.push('C++');
  if (certText.includes('react') || certText.includes('web') || certText.includes('html')) detectedSkills.push('React', 'JavaScript');
  if (certText.includes('network') || certText.includes('cloud') || certText.includes('aws')) detectedSkills.push('Cloud/Networking');
  if (detectedSkills.length === 0) detectedSkills.push('Python', 'SQL');

  const cgpaRaw = parseFloat(r['UG CGPA']);
  const cgpa = !isNaN(cgpaRaw) ? cgpaRaw : 7.0;

  let backlogs = 0;
  const arrRaw = String(r['Standing arrears count'] || '').trim();
  if (arrRaw && !['nil', 'no', 'none', '-'].includes(arrRaw.toLowerCase())) {
    const num = parseInt(arrRaw, 10);
    if (!isNaN(num)) backlogs = num;
  }

  let tenth = parseFloat(r['SSLC%']);
  if (isNaN(tenth)) tenth = 75;

  let twelfth = parseFloat(r['HSC%']) || parseFloat(r['DIPLOMA%']);
  if (isNaN(twelfth)) twelfth = 75;

  students.push({
    id: String(i + 1),
    regNo,
    name,
    email: email.toLowerCase().replace(/\s+/g, ''),
    role: 'student',
    department: 'CSD',
    branch: 'B.E. CSD',
    section: String(r['SECTION'] || 'A').trim() || 'A',
    batch: '2027',
    cgpa,
    backlogs,
    tenthPercentage: tenth,
    twelfthPercentage: twelfth,
    phone: String(r['Mobile Number'] || '').trim(),
    skills: [...new Set(detectedSkills)],
    certifications: String(r['Certification Details'] || '').trim(),
    projects: 'Placement Dashboard & Placement Preparation System',
    internships: '',
    completed: [],
    results: []
  });
}

fs.writeFileSync('shared/classStudents.json', JSON.stringify(students, null, 2), 'utf-8');
console.log('Saved', students.length, 'class students to shared/classStudents.json');
