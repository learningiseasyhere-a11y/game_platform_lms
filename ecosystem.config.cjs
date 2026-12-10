module.exports = {
  apps: [
    {
      name: "lms-api",
      cwd: "./backend",
      script: "dist/server.js",
      instances: 6,
      exec_mode: "cluster",
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 4000,
        DB_CONNECTION_LIMIT: 25,
        REDIS_URL: "redis://127.0.0.1:6379",
      },
    },
    {
      name: "lms-web",
      cwd: "./frontend",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      instances: 2,
      exec_mode: "cluster",
      max_memory_restart: "768M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
