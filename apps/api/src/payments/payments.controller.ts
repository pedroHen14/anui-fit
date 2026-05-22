import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../shared/decorators/public.decorator';
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(_paymentsService: PaymentsService) {}

  @Post('stripe-webhook')
  @Public()
  @ApiOperation({ summary: 'Stripe webhook endpoint for payment events' })
  async stripeWebhook(@Body() _event: unknown) {
    // TODO: Implement with HMAC validation
  }

  @Post('iap-notification')
  @Public()
  @ApiOperation({ summary: 'Apple/Google IAP server notification' })
  async iapNotification(@Body() _notification: unknown) {
    // TODO: Implement
  }
}
