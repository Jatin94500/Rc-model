const admin = require('firebase-admin');

admin.initializeApp();

const db = admin.database();
const auth = admin.auth();
const storage = admin.storage();

module.exports = { admin, db, auth, storage };
