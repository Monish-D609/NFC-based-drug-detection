import mongoose from 'mongoose';
import Tag from '../src/models/Tag';
import Challenge from '../src/models/Challenge';
import ScanLog from '../src/models/ScanLog';

async function queryDatabase() {
  try {
    await mongoose.connect('mongodb://localhost:27017/medtag');
    console.log('\n✓ Connected to MongoDB\n');

    // Query Tags
    console.log('═════════════════════════════════════════');
    console.log('  TAGS COLLECTION');
    console.log('═════════════════════════════════════════');
    const tagCount = await Tag.countDocuments();
    console.log(`Total tags: ${tagCount}\n`);

    const tags = await Tag.find().limit(5);
    console.log('First 5 tags:');
    tags.forEach((tag, i) => {
      const expiry = new Date(tag.expiry).toISOString().split('T')[0];
      console.log(`${i + 1}. UTID: ${tag.utid}`);
      console.log(`   Batch ID: ${tag.batchId}`);
      console.log(`   Expiry: ${expiry}`);
      console.log(`   Tamper Hash: ${(tag as any).tamperHash.substring(0, 16)}...`);
      console.log('');
    });

    // Query Challenges
    console.log('═════════════════════════════════════════');
    console.log('  CHALLENGES COLLECTION');
    console.log('═════════════════════════════════════════');
    const challengeCount = await Challenge.countDocuments();
    console.log(`Total challenges: ${challengeCount}\n`);

    const challenges = await Challenge.find().limit(2);
    if (challenges.length > 0) {
      console.log('Sample challenges:');
      challenges.forEach((challenge, i) => {
        console.log(`${i + 1}. Tag ID: ${(challenge as any).tagId}`);
        console.log(`   Challenge: ${(challenge as any).challenge.substring(0, 20)}...`);
        console.log('');
      });
    }

    // Query ScanLogs
    console.log('═════════════════════════════════════════');
    console.log('  SCANLOGS COLLECTION');
    console.log('═════════════════════════════════════════');
    const scanLogCount = await ScanLog.countDocuments();
    console.log(`Total scan logs: ${scanLogCount}\n`);

    const scanLogs = await ScanLog.find().limit(2);
    if (scanLogs.length > 0) {
      console.log('Sample scan logs:');
      scanLogs.forEach((log, i) => {
        console.log(`${i + 1}. Tag ID: ${(log as any).tagId}`);
        console.log(`   Status: ${(log as any).status}`);
        console.log('');
      });
    }

    console.log('═════════════════════════════════════════');
    console.log('✓ Query complete!\n');

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

queryDatabase();
