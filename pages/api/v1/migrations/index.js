import migrationRunner from "node-pg-migrate";
import { resolve } from "path";
import database from "infra/database";
import { createRouter } from "next-connect";
import controller from "infra/controller.js";

const router = createRouter();
router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

const defaultMigrationsOptions = {
  dryRun: true,
  dir: resolve("infra", "migrations"),
  direction: "up",
  migrationsTable: "pgmigrations",
  verbose: true,
  noLock: true,
};

async function getHandler(request, response) {
  let dbClient;

  dbClient = await database.getNewClient();

  const pendingMigrations = await migrationRunner({
    ...defaultMigrationsOptions,
    dbClient,
  });
  await dbClient.end();
  return response.status(200).json(pendingMigrations);
}

async function postHandler(request, response) {
  let dbClient;

  dbClient = await database.getNewClient();

  const migratedMigrations = await migrationRunner({
    ...defaultMigrationsOptions,
    dbClient,
    dryRun: false,
  });

  await dbClient.end();

  if (migratedMigrations.length > 0) {
    return response.status(201).json(migratedMigrations);
  }

  return response.status(200).json(migratedMigrations);
}
