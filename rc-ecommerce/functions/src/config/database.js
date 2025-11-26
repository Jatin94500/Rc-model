const { rtdb } = require('./firebase');

const getRef = (path) => rtdb.ref(path);

module.exports = { getRef };
