import mongoose from 'mongoose';
import { User } from './server/models.js';

const uri = 'mongodb+srv://snantham23_db_user:eqiQ6MEdidheGckC@placementpath.hfpkkxp.mongodb.net/placement_path?retryWrites=true&w=majority';

async function checkStudent() {
  await mongoose.connect(uri, { family: 4 });
  const student = await User.findOne({ regNo: '61782323112063' });
  console.log('Student record:', JSON.stringify(student, null, 2));
  await mongoose.disconnect();
}

checkStudent();

