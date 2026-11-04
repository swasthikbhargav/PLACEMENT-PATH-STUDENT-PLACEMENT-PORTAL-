import assert from 'node:assert/strict';
import {MongoMemoryServer} from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import ExcelJS from 'exceljs';
import {User,Application} from '../server/models.js';

const mongo=await MongoMemoryServer.create({binary:{version:'7.0.14'}});
const uri=mongo.getUri('placement_tracking_test');
const freePort=createServer();freePort.listen(0,'127.0.0.1');await once(freePort,'listening');const port=freePort.address().port;await new Promise(resolve=>freePort.close(resolve));
let child,logs='';
try{
 await mongoose.connect(uri);
 const password=await bcrypt.hash('OnlyForIntegrationTests123',4);
 const admin=await User.create({name:'Coordinator QA',email:'qa-admin@test.invalid',password,role:'admin',department:'Placement Cell'});
 const student=await User.create({name:'Student QA',email:'qa-student@test.invalid',password,role:'student',department:'CSD',regNo:'61782323112999',cgpa:8,backlogs:0,skills:['Python'],analysis:{score:83}});
 const other=await User.create({name:'Other Student QA',email:'qa-other@test.invalid',password,role:'student',department:'CSD',regNo:'61782323112998',cgpa:8,backlogs:0});
 await Application.init();
 child=spawn(process.execPath,['server/index.js'],{cwd:new URL('..',import.meta.url),env:{...process.env,MONGODB_URI:uri,PORT:String(port),JWT_SECRET:'integration-only-secret-never-used-in-production',AI_API_KEY:'',AI_BASE_URL:'',AI_MODEL:''},stdio:['ignore','pipe','pipe']});
 child.stdout.on('data',x=>logs+=x);child.stderr.on('data',x=>logs+=x);
 const base=`http://127.0.0.1:${port}/api`;
 for(let n=0;n<100;n++){try{if((await fetch(base+'/health')).ok)break}catch{}if(n===99)throw Error('Server startup failed: '+logs);await new Promise(r=>setTimeout(r,100))}
 async function call(path,{token='',method='GET',body,status=200}={}){const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',Authorization:token?'Bearer '+token:''},...(body?{body:JSON.stringify(body)}:{})});const json=await r.json();assert.equal(r.status,status,JSON.stringify(json));return json;}
 const login=async identifier=>(await call('/auth/login',{method:'POST',body:{identifier,password:'OnlyForIntegrationTests123'}})).token;
 const at=await login(admin.email),st=await login(student.email),ot=await login(other.email);
 await call('/drives',{status:401});
 const payload={name:'QA Company',role:'Developer',package:6,cgpa:6,branches:['CSD'],skills:['Python'],date:'2099-12-01',eligibilityCriteria:'2027 batch',googleFormUrl:'https://forms.gle/ExampleForm'};
 await call('/drives',{token:st,method:'POST',body:payload,status:403});
 await call('/drives',{token:at,method:'POST',body:{...payload,googleFormUrl:'https://evil.example/forms'},status:400});
 const drive=await call('/drives',{token:at,method:'POST',body:payload,status:201});
 await call('/drives/'+drive.id,{token:at,method:'PATCH',body:{googleFormUrl:'javascript:alert(1)'},status:400});
 await call('/applications',{token:st,method:'POST',body:{driveId:drive.id},status:400});
 const a=await call('/applications',{token:st,method:'POST',body:{driveId:drive.id,registrationDetails:{branch:'B.E. CSD',section:'A',tenthPercentage:89,twelfthPercentage:86}},status:201});
 assert.equal(a.regNo,student.regNo);assert.equal(a.history.length,1);
 await call('/applications',{token:st,method:'POST',body:{driveId:drive.id,registrationDetails:{branch:'B.E. CSD',section:'A',tenthPercentage:89,twelfthPercentage:86}},status:409});
 assert.equal((await call('/applications',{token:ot})).length,0,'other students cannot read this student history');
 await call('/applications/'+a.id,{token:st,method:'PATCH',body:{status:'Selected',roundName:'Spoof'},status:403});
 await call('/applications/'+a.id,{token:at,method:'PATCH',body:{status:'Selected',roundName:'Skip'},status:400});
 await call('/applications/'+a.id,{token:at,method:'PATCH',body:{status:'Shortlisted',roundName:'Aptitude'}});
 await call('/applications/'+a.id,{token:at,method:'PATCH',body:{status:'Rejected',roundName:'Coding'}});
 await call('/applications/'+a.id,{token:at,method:'PATCH',body:{status:'Interview',roundName:'Restart'},status:409});
 await call('/drives/'+drive.id+'/applications',{token:st,status:403});
 await call('/drives/'+drive.id+'/applications/export',{token:st,status:403});
 const board=await call('/drives/'+drive.id+'/applications',{token:at});assert.equal(board[0].eliminatedAtRound,'Coding');assert.equal(board[0].history.length,3);
 const second=await call('/applications',{token:ot,method:'POST',body:{driveId:drive.id,registrationDetails:{branch:'B.E. CSD',section:'A',tenthPercentage:89,twelfthPercentage:86}},status:201});
 const concurrent=await Promise.all([1,2].map(()=>fetch(base+'/applications/'+second.id,{method:'PATCH',headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},body:JSON.stringify({status:'Shortlisted',expectedStatus:'Applied',roundName:'Aptitude'})})));
 assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
 await call('/applications/'+second.id,{token:at,method:'PATCH',body:{status:'Interview',roundName:'Coding'}});
 await call('/applications/'+second.id,{token:at,method:'PATCH',body:{status:'Selected',roundName:'HR interview'}});
 await call('/applications/'+second.id,{token:at,method:'PATCH',body:{status:'Rejected',roundName:'Late change'},status:409});
 const response=await fetch(base+'/drives/'+drive.id+'/applications/export',{headers:{Authorization:'Bearer '+at}});
 assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/spreadsheetml/);assert.match(response.headers.get('content-disposition'),/\.xlsx/);
 const workbook=new ExcelJS.Workbook();await workbook.xlsx.load(Buffer.from(await response.arrayBuffer()));const sheet=workbook.worksheets[0];assert.equal(sheet.rowCount,3);assert.equal(sheet.getCell('B2').value,student.regNo);assert.equal(sheet.getCell('H2').value,89);assert.equal(sheet.getCell('K2').value,'Yes');assert.equal(sheet.getCell('J3').value,'Selected');
 await call('/drives/'+drive.id,{token:at,method:'DELETE'});assert.equal((await call('/applications',{token:st}))[0].history.length,3);
 console.log('PASS: real Express/JWT/MongoDB registration flow, ownership and coordinator guards, Google Form validation, stage transitions, concurrent updates, elimination lock, selected lock, binary XLSX download and retained history.');
}finally{if(child){child.kill();await once(child,'exit').catch(()=>{})}await mongoose.disconnect();await mongo.stop();}
