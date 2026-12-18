const mongoose = require('mongoose');
const AppError = require('../errors/AppError');

function bucket() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new AppError('Media storage requires a connected database.', 503, 'CONTENT_STORAGE_UNAVAILABLE');
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'siteMedia' });
}

function create(buffer, filename, contentType) {
  return new Promise((resolve, reject) => {
    const upload = bucket().openUploadStream(filename, { metadata: { contentType } });
    upload.once('error', reject);
    upload.once('finish', () => resolve({ id: upload.id.toString(), filename, contentType }));
    upload.end(buffer);
  });
}

function remove(id) {
  if (!mongoose.isValidObjectId(id)) return Promise.resolve(false);
  return bucket().delete(new mongoose.Types.ObjectId(id)).then(() => true).catch((error) => {
    if (error.code === 'ENOENT') return false;
    throw error;
  });
}

function openReadStream(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return bucket().openDownloadStream(new mongoose.Types.ObjectId(id));
}

async function metadata(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return mongoose.connection.db.collection('siteMedia.files').findOne({ _id: new mongoose.Types.ObjectId(id) });
}

module.exports = { create, remove, openReadStream, metadata };
