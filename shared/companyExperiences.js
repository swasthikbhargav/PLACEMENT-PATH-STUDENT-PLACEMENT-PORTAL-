import {initialApplication} from './driveTracking.js';
import {match} from './data.js';
// Synthetic examples for demonstrations, never real alumni outcomes or hiring claims.
export function seniorExperiences(company) {
 return [
 {name:'Ananya · sample senior',department:'CSE',batch:'2025',outcome:'Selected',rounds:[['Aptitude','Cleared','Lost time on work-and-time questions.','Use timed mixed sets and skip lengthy questions on the first pass.'],['Technical','Cleared','Initially missed empty-array cases and duplicate rows in SQL joins.','Test boundary cases; explain INNER JOIN versus LEFT JOIN with sample tables.'],['HR interview','Selected','Project explanation was too long in early practice.','Use a 90-second overview, then explain your own contribution.']]},
 {name:'Kavin · sample senior',department:'IT',batch:'2025',outcome:'Rejected',rounds:[['Aptitude','Cleared','Accuracy dropped under time pressure.','Track incorrect answers and review percentages daily.'],['Technical','Rejected','Could describe hash maps but could not explain the time complexity of the solution.','Practice arrays and maps; explain time and space costs aloud before coding.']]},
 {name:'Meera · sample senior',department:'ECE',batch:'2024',outcome:'Selected',rounds:[['Screening','Cleared','Needed stronger SQL basics.','Practice SELECT, GROUP BY and joins using a small student database.'],['Technical','Cleared','Confused processes and threads in mock practice.','Connect OS concepts to browser tabs and shared memory.'],['Communication','Selected','Answers lacked a clear result.','Use Situation, Task, Action, Result with one measurable example.']]}
 ].map(x=>({...x,company:company.name}));
}
export function demoRegistrations(students,drives,existing=[]) {
 const result=[];
 for(const drive of drives) {
  const count=existing.filter(a=>String(a.driveId)===String(drive.id)).length;
  const candidates=students.filter(s=>s.regNo!=='61782323112001'&&s.email?.endsWith('@demo.college.edu')&&match(s,drive).eligible&&!existing.some(a=>String(a.studentId)===String(s.id)&&String(a.driveId)===String(drive.id))).slice(0,Math.max(0,20-count));
  candidates.forEach((s,i)=>result.push({...initialApplication(s,drive,'platform','2026-09-20T09:00:00.000Z'),id:`demo-registration-${drive.id}-${s.id}`,isDemo:true}));
 }
 return result;
}

// One-time setup for the main presentation account; later registrations stay intact.
export function presentationRegistrations(students,drives,existing=[]) {
 const student=students.find(s=>s.regNo==='61782323112001'&&s.email==='student1@demo.college.edu');
 if(!student)return existing;
 const own=existing.filter(a=>String(a.studentId)===String(student.id));
 const kept=own.filter(a=>drives.some(d=>String(d.id)===String(a.driveId))).slice(0,2);
 const available=drives.filter(d=>match(student,d).eligible&&!kept.some(a=>String(a.driveId)===String(d.id))).slice(0,2-kept.length);
 return [...existing.filter(a=>String(a.studentId)!==String(student.id)),...kept,...available.map(d=>({...initialApplication(student,d,'platform','2026-09-20T09:00:00.000Z'),id:`demo-presentation-${d.id}-${student.id}`,isDemo:true}))];
}
