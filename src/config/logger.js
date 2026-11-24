import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const currentFile= fileURLToPath(import.meta.url);
const currentDirectory= path.dirname(currentFile);
const logsDirectory= path.resolve(currentDirectory,"../../logs");

if(!fs.existsSync(logsDirectory)){
    fs.mkdirSync(logsDirectory,{recursive:true});
}
const fileFormat = winston.format.combine(
  winston.format.timestamp({
    format: "YYYY-MM-DD HH:mm:ss",
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);
const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",

  transports: [   new DailyRotateFile({
      filename: path.join(logsDirectory, "%DATE%-combined.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
      format: fileFormat,
    }),


    new DailyRotateFile({
      filename: path.join(logsDirectory, "%DATE%-error.log"),
      datePattern: "YYYY-MM-DD",
      level: "error",
      maxSize: "20m",
      maxFiles: "30d",
      format: fileFormat,
    }),


    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({
          format: "HH:mm:ss",
        }),
        winston.format.printf(({ timestamp, level, message, stack }) => {
          return `${timestamp} [${level}]: ${stack || message}`;
        })
      ),
    }),
  ],
});

export default logger;
