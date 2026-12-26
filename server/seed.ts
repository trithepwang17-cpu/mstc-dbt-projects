import 'dotenv/config';
import { db } from './db.js';
import { SCHEMA_SQL } from './schema.js';

// Initialize the schema without inserting sample records or deleting data.
await db.executeMultiple(SCHEMA_SQL);
console.log('เตรียมโครงสร้างฐานข้อมูลเรียบร้อยแล้ว');
