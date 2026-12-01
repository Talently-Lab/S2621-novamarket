import rateLimit from "express-rate-limit";
import { sendError } from "../utils/apiError.js";

const parsePositiveInt = (value, fallback) => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
};

const windowMs = parsePositiveInt(
  process.env.AUTH_RATE_LIMIT_WINDOW_MS,
  15 * 60 * 1000,
);

const max = parsePositiveInt(process.env.AUTH_RATE_LIMIT_MAX, 10);

const tooManyRequests = (req, res) =>
  sendError(
    res,
    429,
    "TOO_MANY_REQUESTS",
    "Demasiados intentos. Probá de nuevo en unos minutos",
  );

// skipSuccessfulRequests descuenta la petición cuando requestWasSuccessful
// devuelve true. Cada limitador define qué respuestas no consumen cupo.
const createLimiter = (requestWasSuccessful) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    requestWasSuccessful,
    handler: tooManyRequests,
  });

// Login: solo cuentan las credenciales incorrectas (401).
export const loginLimiter = createLimiter(
  (req, res) => res.statusCode !== 401,
);

// Registro: cuentan las altas y los emails duplicados.
// Un 400 de validación no bloquea a quien está probando el formulario.
export const registerLimiter = createLimiter(
  (req, res) => res.statusCode === 400 || res.statusCode >= 500,
);
