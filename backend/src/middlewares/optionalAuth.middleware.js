import { sendError } from "../utils/apiError.js";
import { getJwtSecret, verifyAuthToken } from "../utils/jwt.js";

export const optionalAuth = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next();
  }

  if (!authorization.startsWith("Bearer ")) {
    return sendError(
      res,
      401,
      "INVALID_TOKEN",
      "El formato del token no es válido"
    );
  }

  if (!getJwtSecret()) {
    console.error("Falta configurar JWT_SECRET");

    return sendError(
      res,
      500,
      "INTERNAL_SERVER_ERROR",
      "Error interno del servidor"
    );
  }

  const token = authorization.slice(7);

  try {
    const decoded = verifyAuthToken(token);

    if (!decoded?.id || !decoded?.role) {
      return sendError(
        res,
        401,
        "INVALID_TOKEN",
        "El token de autenticación no es válido"
      );
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "JwtSecretMissing") {
      console.error("Falta configurar JWT_SECRET");

      return sendError(
        res,
        500,
        "INTERNAL_SERVER_ERROR",
        "Error interno del servidor"
      );
    }

    if (error.name === "TokenExpiredError") {
      return sendError(
        res,
        401,
        "TOKEN_EXPIRED",
        "El token de autenticación ha expirado"
      );
    }

    return sendError(
      res,
      401,
      "INVALID_TOKEN",
      "El token de autenticación no es válido"
    );
  }
};