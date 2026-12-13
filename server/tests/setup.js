const fs = require('fs');
const os = require('os');
const path = require('path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

beforeAll(async () => {
  const cachedBinary = path.join(
    os.homedir(),
    '.cache',
    'mongodb-binaries',
    '7.0.24',
    process.platform === 'win32' ? 'mongod.exe' : 'mongod'
  );

  const options = fs.existsSync(cachedBinary)
    ? { binary: { systemBinary: cachedBinary } }
    : {};

  mongoServer = await MongoMemoryServer.create(options);
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});
