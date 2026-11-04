import 'dotenv/config';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db();
const users = await db.collection('users').find({}).toArray();
console.log('USER_COUNT=' + users.length);
console.log(JSON.stringify(users.slice(0,5).map(u => ({ regNo: u.regNo, email: u.email, department: u.department, role: u.role })), null, 2));
await client.close();
