/**
 * Server Logger configurations
 *
 * Usage:
 *
 * ------------ Direct Logging ------------
 * import { logMessage } from "util/Logger";
 *
 * logMessage(LOG_LEVEL, LOG_MESSAGE);
 *
 * ------------ Streaming Logs (Recording Requests with morgan) ------------
 *
 * import express from "express";
 * import morgan from "morgan";
 *
 * import { stream } from "util/Logger";
 *
 * const app = express();
 *
 * app.use(morgan("combined", { stream }));
 */
import winston from "winston";
import { Format } from "logform";

import accessEnv from "config/accessEnv";
import {
    FileTransportInstance,
    FileTransportOptions,
    ConsoleTransportInstance,
} from "winston/lib/winston/transports";

interface LoggerConfigs {
    format: Format;
    transports: Array<FileTransportInstance | ConsoleTransportInstance>;
    exitOnError: boolean;
}

interface LogFileTransportOptions {
    infoFile: FileTransportOptions;
    errorFile: FileTransportOptions;
}

type LogLevels = "info" | "error" | "alert" | "warning" | "debug";

const logFormat = winston.format.printf(
    (info) => `${info.timestamp} [${info.label}] ${info.level}: ${info.message}`
);

const options: LogFileTransportOptions = {
    infoFile: {
        level: "info",
        filename: `${accessEnv("LOG_FILE_LOCATION", "logs")}/info.log`,
        handleExceptions: true,
        tailable: true,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    },
    errorFile: {
        level: "error",
        filename: `${accessEnv("LOG_FILE_LOCATION", "logs")}/error.log`,
        handleExceptions: true,
        tailable: true,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    },
};

const defaultLogger: LoggerConfigs = {
    format: winston.format.combine(
        winston.format.label({
            label: `HCIM:${accessEnv("NODE_ENV", "development")}`,
        }),
        winston.format.timestamp(),
        logFormat
    ),
    transports: [
        new winston.transports.File(options.infoFile),
        new winston.transports.File(options.errorFile),
        new winston.transports.Console({
            level: "debug",
            handleExceptions: true,
        }),
    ],
    exitOnError: false,
};

/**
 * Change Log levels based on environment
 */
const getLogger = (): winston.Logger => {
    return accessEnv("NODE_ENV", "development") === "development"
        ? winston.createLogger({
              level: "debug",
              ...defaultLogger,
          })
        : winston.createLogger({
              level: "warn",
              ...defaultLogger,
          });
};

const logger = getLogger();

// stream object with a 'write' function that will be used by `morgan` logger.
export const stream = {
    write: (message: string): void => {
        logger.info(message);
    },
};

export const logMessage = (logLevel: LogLevels, message: string): void => {
    logger.log({
        level: logLevel,
        message,
    });
};
