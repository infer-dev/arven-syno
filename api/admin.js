const handler = require('../server').handler;

module.exports = (req, res) => {
  req.url = '/admin';
  return handler(req, res);
};
