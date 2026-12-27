// Dev-only: lets `npm start` serve /api/send-order-email the same way Vercel does in production,
// so order emails are sent from the shop Gmail while developing locally too.
const express = require('express');
const sendOrderEmail = require('../api/send-order-email');

module.exports = function (app) {
  app.post('/api/send-order-email', express.json(), (req, res) => sendOrderEmail(req, res));
};
