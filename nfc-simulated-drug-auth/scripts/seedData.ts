import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { randomUUID } from 'crypto';
import Tag from '../src/models/Tag';
import Challenge from '../src/models/Challenge';
import ScanLog from '../src/models/ScanLog';
import crypto from 'crypto';
import { generateKeyPair, createHashSHA256 } from '../src/utils/cryptography';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medtag';

const seedData = async (): Promise<void> => {
  try {
    // modern mongoose: no legacy options required
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB');

    // Parse command line argument for count (default: 10)
    const count = parseInt(process.argv[2] || '10', 10);
    console.log(`\nGenerating ${count} random NFC tags with real cryptographic keys...\n`);

    // Seed Tags with real RSA keys
    const tags = [];
    for (let i = 0; i < count; i++) {
      const { publicKey, privateKey } = generateKeyPair();
      const batchId = `BATCH-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 1); // 1 year from now
      const salt = Math.random().toString(36).substring(2);
      const tamperHash = createHashSHA256(`${batchId}${expiry}${salt}`);

      tags.push({
        utid: randomUUID(),
        batchId,
        expiry,
        publicKey,
        privateKey,
        tamperHash,
        createdAt: new Date(),
      });
    }

    await Tag.insertMany(tags);
    console.log(`✓ Successfully inserted ${count} NFC tags with cryptographic keys\n`);

    // Display inserted tags summary
    console.log('Sample Inserted Tags:');
    console.log('─'.repeat(90));
    tags.slice(0, 3).forEach((tag, idx) => {
      console.log(`${idx + 1}. UTID: ${tag.utid}`);
      console.log(`   Batch ID: ${tag.batchId}`);
      console.log(`   Expiry: ${tag.expiry.toISOString().split('T')[0]}`);
      console.log(`   Tamper Hash: ${tag.tamperHash.substring(0, 20)}...`);
      console.log('');
    });
    if (count > 3) {
      console.log(`... and ${count - 3} more tags`);
    }
    console.log('─'.repeat(90));

    // Show total tags in database
    const totalTags = await Tag.countDocuments();
    console.log(`\nTotal tags in database: ${totalTags}`);

    // Seed Challenges (sample data for testing)
    const challengeData = tags.slice(0, 2).map(tag => ({
      utid: tag.utid,
      challenge: crypto.randomBytes(32).toString('hex'),
      timestamp: new Date(),
    }));
    
    await Challenge.insertMany(challengeData);
    console.log(`✓ Seeded ${challengeData.length} challenges`);

    // Seed Scan Logs (sample data for testing)
    const scanLogData = tags.slice(0, 2).map((tag, idx) => ({
      utid: tag.utid,
      scanTime: new Date(),
      ip: `192.168.1.${100 + idx}`,
      result: idx % 2 === 0 ? 'GENUINE' : 'FAKE',
    }));
    
    await ScanLog.insertMany(scanLogData);
    console.log(`✓ Seeded ${scanLogData.length} scan logs`);

    await mongoose.disconnect();
    console.log('\n✓ Seeding complete and disconnected from MongoDB\n');
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();