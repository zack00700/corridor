import {
  Controller,
  Post,
  Get,
  Req,
  Res,
  Query,
  Logger,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { WhatsappService } from './whatsapp.service';
import { verifyWebhookSignature } from '../../shared/crypto.utils';

/**
 * Controller webhook WhatsApp Cloud API
 *
 * GET  /webhook/whatsapp — Vérification initiale du webhook (Meta challenge)
 * POST /webhook/whatsapp — Réception des messages entrants
 *
 * SÉCURITÉ :
 * - GET : vérifie le verify_token (shared secret avec Meta)
 * - POST : vérifie la signature HMAC-SHA256 du payload (app_secret)
 * - Rejette toute requête sans signature valide
 */
@Controller('webhook/whatsapp')
export class WhatsappController {
  private readonly logger = new Logger(WhatsappController.name);
  private readonly verifyToken: string;
  private readonly appSecret: string;

  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly configService: ConfigService,
  ) {
    this.verifyToken = this.configService.get('WHATSAPP_VERIFY_TOKEN', '');
    this.appSecret = this.configService.get('WHATSAPP_APP_SECRET', '');
  }

  /**
   * GET — Webhook verification (Meta challenge-response)
   */
  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
    @Res() res: Response,
  ) {
    if (mode === 'subscribe' && token === this.verifyToken) {
      this.logger.log('Webhook verified successfully');
      return res.status(200).send(challenge);
    }

    this.logger.warn(`Webhook verification failed — token mismatch`);
    return res.status(403).send('Forbidden');
  }

  /**
   * POST — Réception des messages entrants
   * TOUJOURS répondre 200 à Meta, même en cas d'erreur interne
   */
  @Post()
  async receive(
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
  ) {
    // 1. Vérification signature HMAC
    if (this.appSecret) {
      const signature = req.headers['x-hub-signature-256'] as string;
      const rawBody = req.rawBody?.toString() || JSON.stringify(req.body);

      if (!signature || !verifyWebhookSignature(rawBody, signature, this.appSecret)) {
        this.logger.warn('Invalid webhook signature — rejecting request');
        return res.status(401).send('Invalid signature');
      }
    }

    // 2. Répondre 200 immédiatement (Meta attend < 5s)
    res.status(200).send('OK');

    // 3. Traiter le message en arrière-plan
    try {
      const body = req.body;
      await this.processWebhookPayload(body);
    } catch (err) {
      this.logger.error(`Webhook processing error: ${(err as Error).message}`);
    }
  }

  /**
   * Parse le payload Meta et dispatch au service
   */
  private async processWebhookPayload(body: any): Promise<void> {
    // Vérifier que c'est bien un événement WhatsApp Business Account
    if (body?.object !== 'whatsapp_business_account') {
      this.logger.debug(`Ignoring non-WhatsApp payload: object=${body?.object}`);
      return;
    }

    const entry = body?.entry;
    if (!Array.isArray(entry)) return;

    for (const e of entry) {
      const changes = e?.changes;
      if (!Array.isArray(changes)) continue;

      for (const change of changes) {
        if (change?.field !== 'messages') continue;

        const value = change?.value;
        if (!value) continue;

        // --- Handle delivery/read status updates (sent, delivered, read, failed) ---
        const statuses = value?.statuses;
        if (Array.isArray(statuses)) {
          for (const status of statuses) {
            this.logger.debug(
              `Message status update: id=${status?.id} status=${status?.status} recipient=${status?.recipient_id}`,
            );
            if (status?.status === 'failed') {
              const errorCode = status?.errors?.[0]?.code;
              const errorTitle = status?.errors?.[0]?.title;
              this.logger.warn(
                `Message delivery failed: id=${status?.id} error=${errorCode} ${errorTitle}`,
              );
            }
          }
        }

        // --- Handle incoming messages ---
        const messages = value?.messages;
        if (!Array.isArray(messages)) continue;

        const contacts = value?.contacts;

        for (const msg of messages) {
          const phone = msg?.from;
          if (!phone) continue;

          // Log contact name if available
          const contact = Array.isArray(contacts)
            ? contacts.find((c: any) => c?.wa_id === phone)
            : undefined;
          if (contact?.profile?.name) {
            this.logger.debug(
              `Message from ${contact.profile.name} (${phone})`,
            );
          }

          let responseText: string;

          if (msg.type === 'text' && msg.text?.body) {
            responseText = await this.whatsappService.handleIncomingText(
              phone,
              msg.text.body,
            );
          } else if (msg.type === 'location') {
            responseText = await this.whatsappService.handleIncomingLocation(
              phone,
              msg.location?.latitude,
              msg.location?.longitude,
              msg.location?.name,
            );
          } else {
            // Type non supporté (image, audio, document, sticker, etc.)
            this.logger.debug(`Unsupported message type: ${msg.type}`);
            responseText =
              'CorridorWiki accepte uniquement les messages texte et les positions GPS.';
          }

          if (responseText) {
            await this.whatsappService.sendMessage(phone, responseText);
          }
        }
      }
    }
  }
}
