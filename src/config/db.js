const serverlessMysql = require("serverless-mysql");

const db = serverlessMysql({
  config: {
    host: process.env.ENDPOINT,
    database: process.env.DATABASE,
    user: process.env.USER,
    password: process.env.PASSWORD,
    port: process.env.PORT,
  },
});

module.exports = db;
