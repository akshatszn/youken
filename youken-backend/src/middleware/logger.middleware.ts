import { Request, Response, NextFunction } from "express";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  const { method, path, ip } = req;

  res.on("finish", () => {
    const ms = Date.now() - start;
    const status = res.statusCode;
    const color = status >= 500 ? "31" : status >= 400 ? "33" : status >= 300 ? "36" : "32";
    console.log(
      `\x1b[${color}m${method}\x1b[0m ${path} \x1b[${color}m${status}\x1b[0m ${ms}ms ${ip}`
    );
  });

  next();
}
