const mongoose = require("mongoose");

function healthCheck(req, res) {
  const readyState = mongoose.connection?.readyState;
  const database = readyState === 1 ? "connected" : "disconnected";

  res.status(200).json({
    status: "ok",
    timestamp: new Date(),
    database,
    environment: process.env.NODE_ENV || "development",
  });
}

module.exports = { healthCheck };

