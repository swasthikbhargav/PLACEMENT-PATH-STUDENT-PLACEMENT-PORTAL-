export const APPLICATION_STAGES = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
const advancingStages = APPLICATION_STAGES.slice(0, 4);
export function trackingError(message, status = 400) { const error = new Error(message); error.status = status; return error; }
export function googleFormUrl(value = '') {
  if (typeof value !== 'string') throw trackingError('Enter a Google Forms URL.');
  const text = value.trim();
  if (!text) return '';
  let url; try { url = new URL(text); } catch { throw trackingError('Enter a valid Google Forms link.'); }
  const validPath = url.hostname === 'forms.gle'
    ? /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
    : url.hostname === 'docs.google.com' && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform\/?$/.test(url.pathname);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !validPath)
    throw trackingError('Use an HTTPS forms.gle link or a docs.google.com/forms/.../viewform link. Paste the URL, not iframe HTML.');
  return url.href;
}
export function driveFields(body) {
  const keys = ['name','role','package','cgpa','branches','skills','date','location','description','eligibilityCriteria','googleFormUrl'];
  const data = Object.fromEntries(keys.filter(k => k in body).map(k => [k, body[k]]));
  if ('googleFormUrl' in data) data.googleFormUrl = googleFormUrl(data.googleFormUrl);
  if ('eligibilityCriteria' in data && (typeof data.eligibilityCriteria !== 'string' || data.eligibilityCriteria.length > 2000))
    throw trackingError('Eligibility details must be text under 2,000 characters.');
  return data;
}
export function trackedApplication(application) {
  const a = application?.toJSON ? application.toJSON() : application;
  const status = a.isEliminated ? 'Rejected' : a.status || 'Applied';
  const history = a.history?.length ? a.history : [{roundName: status === 'Applied' ? 'Registration' : 'Existing recorded stage', date: a.date, result: status}];
  return {...a, status, history, isEliminated: status === 'Rejected', eliminatedAtRound: status === 'Rejected' ? a.eliminatedAtRound || history.at(-1)?.roundName || 'Not recorded' : ''};
}
export function initialApplication(student, drive, source = 'platform', now = new Date().toISOString()) {
  return {studentId:student.id,studentName:student.name,regNo:student.regNo,email:student.email,department:student.department,branch:student.branch,section:student.section,cgpa:student.cgpa,tenthPercentage:student.tenthPercentage,twelfthPercentage:student.twelfthPercentage,driveId:drive.id,company:drive.name,role:drive.role,package:drive.package,status:'Applied',date:now,isEliminated:false,eliminatedAtRound:'',registrationSource:source,history:[{roundName:'Registration',date:now,result:'Applied'}]};
}
export function nextStage(application) {
  const a = trackedApplication(application);
  return a.isEliminated || a.status === 'Selected' ? null : advancingStages[advancingStages.indexOf(a.status) + 1] || null;
}
export function transitionApplication(application, body, now = new Date().toISOString()) {
  const a = trackedApplication(application);
  if (a.isEliminated || a.status === 'Selected') throw trackingError('This application has a final outcome and cannot progress further.', 409);
  if (body.expectedStatus && body.expectedStatus !== a.status) throw trackingError('This application changed. Refresh the board and try again.', 409);
  const status = body.isEliminated === true ? 'Rejected' : body.status;
  if (!APPLICATION_STAGES.includes(status) || (status !== 'Rejected' && status !== nextStage(a))) throw trackingError('Move to the next stage or mark the student eliminated.');
  const roundName = String(body.roundName || body.eliminatedAtRound || '').trim();
  if (!roundName || roundName.length > 120) throw trackingError('Enter a round name under 120 characters.');
  const date = body.date || now;
  const time = new Date(date).getTime();
  if (!Number.isFinite(time) || time > new Date(now).getTime() + 60000 || time < new Date(a.history.at(-1)?.date || a.date).getTime())
    throw trackingError('Round date must follow the previous entry and cannot be in the future.');
  return {...a,status,isEliminated:status === 'Rejected',eliminatedAtRound:status === 'Rejected' ? roundName : '',history:[...a.history,{roundName,date:new Date(time).toISOString(),result:status}]};
}
export function registrationRows(applications, students) {
  const directory = new Map(students.map(s => [String(s.id || s._id), s]));
  return applications.map(original => {
    const a = trackedApplication(original), s = directory.get(String(a.studentId));
    return {name:a.studentName || s?.name || 'Student removed',regNo:a.regNo || s?.regNo || '',email:a.email || s?.email || '',...Object.fromEntries(['department','branch','section','cgpa','tenthPercentage','twelfthPercentage'].map(k=>[k,a[k]??s?.[k]??''])),status:a.status,eliminated:a.isEliminated ? 'Yes' : 'No',demo:a.isDemo?'Sample':'No'};
  });
}

export const REGISTRATION_FIELDS=[['name','Full name'],['email','Email'],['department','Department'],['branch','Branch / degree'],['section','Section'],['cgpa','CGPA'],['tenthPercentage','10th marks (%)'],['twelfthPercentage','12th marks (%)']];
export function registrationDetails(profile, submitted={}) {
 const data=Object.fromEntries(REGISTRATION_FIELDS.map(([key])=>[key,submitted[key]??profile[key]??'']));
 for(const key of ['name','email','department','branch','section']) {if(typeof data[key]!=='string'||!data[key].trim()||data[key].length>180)throw trackingError('Please enter a valid '+key+'.');data[key]=data[key].trim();}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))throw trackingError('Enter a valid email address.');
 if(!['CSE','CSD','AIML','AIDS','IT','EEE','ECE'].includes(data.department))throw trackingError('Choose a valid department.');
 for(const key of ['cgpa','tenthPercentage','twelfthPercentage']) {if(data[key]===''||data[key]===null||!Number.isFinite(Number(data[key]))||Number(data[key])<0||Number(data[key])>(key==='cgpa'?10:100))throw trackingError('Enter valid '+key+' within range.');data[key]=Number(data[key]);}
 return data;
}
