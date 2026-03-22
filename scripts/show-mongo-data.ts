import { MongoClient } from 'mongodb';
import * as fs from 'fs';
import * as path from 'path';

const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      process.env[key.trim()] = valueParts.join('=').trim();
    }
  });
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cpass';
const DB_NAME = 'cpass';

async function showAllData() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB Atlas\n');
    
    const db = client.db(DB_NAME);
    
    console.log('='.repeat(60));
    console.log('USERS COLLECTION');
    console.log('='.repeat(60));
    const users = await db.collection('users').find({}).toArray();
    
    if (users.length === 0) {
      console.log('No users found.\n');
    } else {
      users.forEach((user, index) => {
        console.log(`\n--- User ${index + 1} ---`);
        console.log(`  _id: ${user._id}`);
        console.log(`  email: ${user.email}`);
        console.log(`  passwordHash: ${user.passwordHash}`);
        console.log(`  masterCode: ${user.masterCode}`);
        console.log(`  masterCode type: ${typeof user.masterCode}`);
        console.log(`  masterCode length: ${user.masterCode?.length || 'N/A'}`);
        console.log(`  createdAt: ${user.createdAt}`);
        console.log(`  updatedAt: ${user.updatedAt}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('VAULTITEMS COLLECTION (Passwords)');
    console.log('='.repeat(60));
    const vaultItems = await db.collection('vaultitems').find({}).toArray();
    
    if (vaultItems.length === 0) {
      console.log('No vault items found.\n');
    } else {
      vaultItems.forEach((item, index) => {
        console.log(`\n--- Vault Item ${index + 1} ---`);
        console.log(`  _id: ${item._id}`);
        console.log(`  userId: ${item.userId}`);
        console.log(`  title: ${item.title}`);
        console.log(`  username: ${item.username}`);
        console.log(`  passwordEncrypted: ${item.passwordEncrypted}`);
        console.log(`  createdAt: ${item.createdAt}`);
        console.log(`  updatedAt: ${item.updatedAt}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('NOTES COLLECTION');
    console.log('='.repeat(60));
    const notes = await db.collection('notes').find({}).toArray();
    
    if (notes.length === 0) {
      console.log('No notes found.\n');
    } else {
      notes.forEach((note, index) => {
        console.log(`\n--- Note ${index + 1} ---`);
        console.log(`  _id: ${note._id}`);
        console.log(`  userId: ${note.userId}`);
        console.log(`  title: ${note.title}`);
        console.log(`  content: ${note.content}`);
        console.log(`  createdAt: ${note.createdAt}`);
        console.log(`  updatedAt: ${note.updatedAt}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('CARDS COLLECTION');
    console.log('='.repeat(60));
    const cards = await db.collection('cards').find({}).toArray();
    
    if (cards.length === 0) {
      console.log('No cards found.\n');
    } else {
      cards.forEach((card, index) => {
        console.log(`\n--- Card ${index + 1} ---`);
        console.log(`  _id: ${card._id}`);
        console.log(`  userId: ${card.userId}`);
        console.log(`  cardHolder: ${card.cardHolder}`);
        console.log(`  cardNumberEncrypted: ${card.cardNumberEncrypted}`);
        console.log(`  expiry: ${card.expiry}`);
        console.log(`  cvvEncrypted: ${card.cvvEncrypted}`);
        console.log(`  createdAt: ${card.createdAt}`);
        console.log(`  updatedAt: ${card.updatedAt}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total Users: ${users.length}`);
    console.log(`Total Vault Items: ${vaultItems.length}`);
    console.log(`Total Notes: ${notes.length}`);
    console.log(`Total Cards: ${cards.length}`);
    
  } catch (error) {
    console.error('Error:', (error as Error).message);
  } finally {
    await client.close();
  }
}

showAllData();
