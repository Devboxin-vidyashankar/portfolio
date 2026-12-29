import type { ErrorRequestHandler, RequestHandler } from "express";

export const notFound: RequestHandler = (_req, res) => { res.status(404).json({ error: { message: "Not found." } }); };

/** Details go to the log, never to the visitor. */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const status = typeof err?.status === "number" && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) req.log?.error({ err }, "unhandled error");
  res.status(status).json({ error: { message: status === 500 ? "Something went wrong on the server." : "The request could not be read." } });
};
