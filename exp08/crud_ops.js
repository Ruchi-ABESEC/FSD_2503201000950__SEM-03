const { MongoClient } = require('mongodb');

const uri = 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';
const collectionName = 'students';

async function runOperations() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected successfully to MongoDB');

    const db = client.db(dbName);
    const students = db.collection(collectionName);

    const newStudents = [
      { rollNo: '101', name: 'Aarav', age: 19, branch: 'CSE' },
      { rollNo: '102', name: 'Priya', age: 21, branch: 'IT' },
      { rollNo: '103', name: 'Rohan', age: 22, branch: 'CSE' },
      { rollNo: '104', name: 'Sneha', age: 20, branch: 'ECE' },
      { rollNo: '105', name: 'Vikram', age: 23, branch: 'ME' }
    ];

    const insertResult = await students.insertMany(newStudents);
    console.log(`1. Inserted ${insertResult.insertedCount} student records.`);

    const olderStudents = await students.find({ age: { $gt: 20 } }).toArray();
    console.log('2. Students older than 20:', olderStudents);

    const updateResult = await students.updateOne(
      { rollNo: '101' },
      { $set: { age: 21 } }
    );
    console.log(`3. Updated ${updateResult.modifiedCount} student age using $set.`);

    const deleteResult = await students.deleteOne({ rollNo: '105' });
    console.log(`4. Deleted ${deleteResult.deletedCount} student record.`);

    const remainingStudents = await students.find().toArray();
    console.log('Remaining students in collection:', remainingStudents);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.close();
  }
}

runOperations();
