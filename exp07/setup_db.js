require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';
const collectionName = 'students';

async function setupDatabase() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected successfully to MongoDB');

    const db = client.db(dbName);
    const collections = await db.listCollections({ name: collectionName }).toArray();

    if (collections.length === 0) {
      await db.createCollection(collectionName);
      console.log(`Database '${dbName}' and collection '${collectionName}' created.`);
    } else {
      console.log(`Collection '${collectionName}' already exists in '${dbName}'.`);
    }

    const sampleStudent = {
      rollNo: '2503201000950',
      name: 'Ruchi Kumari',
      branch: 'CSE',
      semester: 3
    };

    const existing = await db.collection(collectionName).findOne({ rollNo: sampleStudent.rollNo });
    if (!existing) {
      await db.collection(collectionName).insertOne(sampleStudent);
      console.log('Sample student document inserted.');
    }

    const students = await db.collection(collectionName).find().toArray();
    console.log('Current documents in students collection:', students);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.close();
  }
}

setupDatabase();
