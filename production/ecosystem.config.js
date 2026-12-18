module.exports = {
  apps: [{
    name: 'stem-contracting',
    script: 'server.js',
    cwd: __dirname,
    env: {
      NODE_ENV: 'production',
      HTTP_PORT: 80,
      HTTPS_PORT: 443,
      ACME_PORT: 8880,
      AUTO_RENEW: '1',
      CLIENT_ORIGIN: 'https://www.stem-contracting.com,https://stem-contracting.com',
    },
    max_memory_restart: '500M',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    error_file: './logs/error.log',
    out_file: './logs/output.log',
  }],
};
