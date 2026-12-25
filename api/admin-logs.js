const handler = require('../server').handler;

module.exports = (req, res) => {
  req.url = '/api/admin/logs';
  return handler(req, res);
};
