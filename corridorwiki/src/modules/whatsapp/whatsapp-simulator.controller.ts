import { Controller, Post, Body, Logger } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';

/**
 * Simulateur WhatsApp local — DÉVELOPPEMENT UNIQUEMENT
 * Permet de tester les commandes sans passer par Meta.
 *
 * POST /api/simulate/whatsapp
 * Body: { "phone": "+22890123456", "text": "CK Cinkansé 45 embouteillage" }
 * Body: { "phone": "+22890123456", "latitude": 11.1, "longitude": 0.017, "caption": "CK Cinkansé 45" }
 */
@Controller('api/simulate/whatsapp')
export class WhatsappSimulatorController {
  private readonly logger = new Logger(WhatsappSimulatorController.name);

  constructor(private readonly whatsappService: WhatsappService) {}

  @Post()
  async simulate(
    @Body()
    body: {
      phone: string;
      text?: string;
      latitude?: number;
      longitude?: number;
      caption?: string;
    },
  ) {
    if (!body.phone) {
      return { error: 'phone is required' };
    }

    let response: string;

    if (body.latitude !== undefined && body.longitude !== undefined) {
      response = await this.whatsappService.handleIncomingLocation(
        body.phone,
        body.latitude,
        body.longitude,
        body.caption,
      );
    } else if (body.text) {
      response = await this.whatsappService.handleIncomingText(
        body.phone,
        body.text,
      );
    } else {
      return { error: 'text or latitude/longitude required' };
    }

    this.logger.log(`Simulated: ${body.phone} → ${body.text || 'location'}`);

    return {
      phone: body.phone,
      input: body.text || `loc:${body.latitude},${body.longitude}`,
      response,
    };
  }
}
