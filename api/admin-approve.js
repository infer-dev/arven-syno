const handler = require('../server').handler;

module.exports = (req, res) => {
  req.url = '/api/admin/approve';
  return handler(req, res);
};
