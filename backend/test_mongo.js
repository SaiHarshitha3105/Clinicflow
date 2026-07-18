const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

async function test() {
  const dbPath = path.join(__dirname, 'test-db');
  if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath);

  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath: dbPath,
      storageEngine: 'wiredTiger'
    }
  });
  
  await mongod.stop();
  console.log("Stopped. Folder exists:", fs.existsSync(dbPath));
}
test();
