import {demoRegistrations} from '../shared/companyExperiences.js';
import {handbookMaterials} from '../shared/handbooks.js';
import {materialsSeed} from '../shared/curriculum.js';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {MongoMemoryServer} from 'mongodb-memory-server-core';
import {User,Drive,Material,Application} from './models.js';
import {students,companies,admin} from '../shared/data.js';

async function ensureMongoUri() {
  const configured = process.env.MONGODB_URI?.trim();
  if (configured && process.env.MONGODB_USE_MEMORY !== 'true') {
    try {
      await mongoose.connect(configured, { family: 4, serverSelectionTimeoutMS: 3000 });
      console.log('Using configured MongoDB URI for seed data:', configured.replace(/:[^:@]+@/, ':****@'));
      return configured;
    } catch (e) {
      console.warn('Could not connect to MongoDB URI (' + e.message + '). Falling back to memory server.');
    }
  }
  const candidateBin = process.env.MONGOMS_SYSTEM_BINARY || path.join(process.env.USERPROFILE || '', '.cache', 'mongodb-binaries', 'mongodb-win32-x86_64-windows-7.0.14', 'bin', 'mongod.exe');
  const hasSysBin = fs.existsSync(candidateBin);
  if (hasSysBin) {
    process.env.MONGOMS_SYSTEM_BINARY = candidateBin;
  }
  const memory = await MongoMemoryServer.create({ binary: hasSysBin ? { systemBinary: candidateBin, version: '7.0.14' } : { version: '7.0.14' } });
  process.env.MONGODB_URI = memory.getUri('placement_path');
  console.log('Using embedded MongoDB memory server for local seed data.', process.env.MONGODB_URI);
  return process.env.MONGODB_URI;
}

const targetUri = await ensureMongoUri();
if (mongoose.connection.readyState === 0) {
  await mongoose.connect(targetUri);
}
const password = await bcrypt.hash(process.env.SEED_PASSWORD || 'Placement@123', 12);

for (const s of [...students, admin]) {
  const {id, ...data} = s;
  await User.updateOne(
    s.role === 'admin' ? { email: s.email } : { regNo: s.regNo },
    { $set: { password, role: s.role || 'student' }, $setOnInsert: data },
    { upsert: true }
  );
}

for (const s of students) {
  const oldDepartment = ['CSD', 'CSE', 'IT', 'ECE', 'EEE'][(Number(s.id) - 1) % 5];
  await User.updateOne({ regNo: s.regNo, email: s.email, department: oldDepartment }, { $set: { department: s.department } });
}

for (const c of companies) {
  const {id, ...data} = c;
  await Drive.updateOne({ $or: [{ seedId: id }, { name: c.name }] }, { $set: { ...data, seedId: id } }, { upsert: true, setDefaultsOnInsert: true });
}

for (const m of [...handbookMaterials, ...materialsSeed]) {
  const {id, ...data} = m;
  await Material.updateOne({ seedId: id }, { $setOnInsert: { ...data, seedId: id } }, { upsert: true });
}

console.log(`Seeded ${students.length} sample students (20 per department), coordinator, 7 companies and 28 study guides and 7 PDF handbooks. Existing records preserved.`);

if (process.argv.includes('--demo-registrations')) {
  const users = (await User.find({ role: 'student' })).map(s => s.toJSON());
  const drives = (await Drive.find()).map(d => d.toJSON());
  const existing = (await Application.find()).map(a => a.toJSON());
  for (const row of demoRegistrations(users, drives, existing)) {
    const {id, ...data} = row;
    const seed = students.find(s => s.regNo === row.regNo);
    await Application.updateOne({ studentId: row.studentId, driveId: row.driveId }, { $setOnInsert: { ...data, branch: row.branch ?? seed?.branch, section: row.section ?? seed?.section, tenthPercentage: row.tenthPercentage ?? seed?.tenthPercentage, twelfthPercentage: row.twelfthPercentage ?? seed?.twelfthPercentage } }, { upsert: true });
  }
  console.log('Synthetic demo registrations added, up to 20 per drive. Existing applications preserved.');
}

await mongoose.disconnect();
