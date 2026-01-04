require("dotenv").config();
const fastify = require("fastify")({ logger: true });

/* =======================
   CORS (WAJIB UNTUK FE)
======================= */
fastify.register(require("@fastify/cors"), {
  origin: [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://192.168.1.6:3000",
  ],
});

/* =======================
   HEALTH CHECK
======================= */
fastify.get("/health", async () => {
  return { status: "ok", service: "backend alive" };
});

/* =======================
   MODULE ROUTES
======================= */
const crawlerRoutes = require("./modules/crawler/crawler.routes");
const publicationRoutes = require("./modules/publication/publication.routes");
const { publicationYearApi, citationYearApi } = require("./app/statisticApi");
const { journalDetailApi } = require("./app/journalDetailApi");

const { connect: connectDb, close: closeDb } = require("./db");

/* =======================
   REGISTER ROUTES
======================= */
fastify.register(publicationRoutes, { prefix: "/" });
fastify.register(crawlerRoutes, { prefix: "/" });
fastify.register(publicationYearApi);
fastify.register(citationYearApi);
fastify.register(journalDetailApi);

/* =======================
   SERVER START
======================= */
const start = async () => {
  try {
    const port = process.env.PORT
      ? parseInt(process.env.PORT)
      : 5000;

    const mongoUri =
      process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/journal_crawling";

    try {
      await connectDb(mongoUri);
      fastify.log.info("Database connected");
    } catch (e) {
      fastify.log.warn(
        "Database connection failed — continuing without DB: " +
          (e?.message || e)
      );
    }

    await fastify.listen({ port, host: "0.0.0.0" });

    /* Scheduler */
    try {
      const scheduler = require("./scheduler/crawler");
      scheduler.startScheduler();
      fastify.log.info("Scheduler started");
    } catch (e) {
      fastify.log.error(
        "Failed to start scheduler: " + (e?.message || e)
      );
    }
  } catch (err) {
    fastify.log.error(err);
    try {
      await closeDb();
    } catch (e) {}
    process.exit(1);
  }
};

process.on("SIGINT", async () => {
  try {
    await closeDb();
  } catch (e) {}
  process.exit(0);
});

start();
