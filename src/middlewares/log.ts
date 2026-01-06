import { NextFunction } from "express";
import { Response } from "express";
import { Request } from "express";

export const log = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const start = process.hrtime.bigint();

    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      console.log(
        `LOG: ${req.method} ${req.url} -> ${
          res.statusCode
        } (${durationMs.toFixed(1)}ms)`
      );
    });

    next();
  };
};
