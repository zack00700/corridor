import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { json } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true, // Nécessaire pour vérifier la signature HMAC du webhook WhatsApp
  });
  const logger = new Logger('Bootstrap');
  const isProduction = process.env.NODE_ENV === 'production';

  // Trust proxy when behind nginx / load balancer
  if (isProduction) {
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  // Disable x-powered-by header
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  // Request body size limit (1 MB)
  app.use(json({ limit: '1mb' }));

  // Production: restrict log levels
  if (isProduction) {
    app.useLogger(['error', 'warn', 'log']);
  }

  // Request logging middleware
  const requestLogger = new Logger('HTTP');
  app.use((req: any, res: any, next: any) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      const message = `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;
      if (res.statusCode >= 500) {
        requestLogger.error(message);
      } else if (res.statusCode >= 400) {
        requestLogger.warn(message);
      } else {
        requestLogger.log(message);
      }
    });
    next();
  });

  // Sécurité : headers HTTP (CSP adapté pour Leaflet + OpenStreetMap tiles)
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"], // Tailwind + Leaflet inline styles
          imgSrc: [
            "'self'",
            'data:',
            'https://*.tile.openstreetmap.org',
            'https://unpkg.com',
          ],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
        },
      },
    }),
  );

  // Sécurité : validation globale des entrées
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip propriétés non décorées
      forbidNonWhitelisted: true, // rejeter les propriétés inconnues
      transform: true,
    }),
  );

  // CORS — supports comma-separated origins via CORS_ORIGIN env var
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  const origins = corsOrigin.includes(',')
    ? corsOrigin.split(',').map((o) => o.trim())
    : corsOrigin;

  app.enableCors({
    origin: origins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: isProduction ? 86400 : undefined, // Cache preflight 24h in prod
  });

  // Graceful shutdown (drain connections, close DB, etc.)
  app.enableShutdownHooks();

  const port = process.env.APP_PORT || 3000;
  await app.listen(port);
  logger.log(`CorridorWiki API running on port ${port}`);
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap();
