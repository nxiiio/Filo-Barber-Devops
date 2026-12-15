import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DataSource } from "typeorm";
import { AdminUser } from "../models/admin-user.model.js";
import { Appointment } from "../models/appointment.model.js";
import { Barber } from "../models/barber.model.js";
import { Service } from "../models/service.model.js";
import { SnakeNamingStrategy } from "./snake-naming.strategy.js";

export const ENTITIES = [Barber, Service, Appointment, AdminUser];

export type DataSourceConfig =
  | string
  | {
      type: "mysql";
      host: string;
      port: number;
      username: string;
      password: string;
      database: string;
    };

export function createDataSource(config: DataSourceConfig): DataSource {
  if (typeof config !== "string") {
    return new DataSource({
      type: "mysql",
      host: config.host,
      port: config.port,
      username: config.username,
      password: config.password,
      database: config.database,
      entities: ENTITIES,
      namingStrategy: new SnakeNamingStrategy(),
      synchronize: true
    });
  }

  const databasePath = config;
  if (databasePath !== ":memory:") mkdirSync(dirname(databasePath), { recursive: true });

  return new DataSource({
    type: "better-sqlite3",
    database: databasePath,
    entities: ENTITIES,
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: true,
    enableWAL: databasePath !== ":memory:",
    prepareDatabase: (db) => {
      db.pragma("foreign_keys = ON");
      db.pragma("busy_timeout = 5000");
    }
  });
}

export async function initializeDataSource(config: DataSourceConfig): Promise<DataSource> {
  return createDataSource(config).initialize();
}
