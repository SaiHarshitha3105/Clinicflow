const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

async function test() {
  const dbPath = path.join(__dirname, 'test-db');
  if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath);

  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath: dbPath,
      storageEngine: 'wiredTiger'
    }
  });

  console.log("URI:", mongod.getUri());
  await mongod.stop();
  console.log("Stopped.");
}
test();
