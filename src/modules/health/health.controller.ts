import { Controller, HttpCode, Get } from '@common/decorators';
import { ApiTags, ApiOperation, ApiOkResponse } from '@common/swagger';
import { HttpStatus } from '@common/enums';

@ApiTags('health')
@Controller('/health')
export class HealthController {
  @Get('/')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiOkResponse({ description: 'Service is healthy' })
  healthCheck(): { status: string; timestamp: number } {
    return {
      status: 'OK',
      timestamp: Date.now(),
    };
  }

  @Get('/ready')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Readiness check endpoint' })
  @ApiOkResponse({ description: 'Service is ready' })
  readyCheck(): { status: string; timestamp: number } {
    return {
      status: 'READY',
      timestamp: Date.now(),
    };
  }
}
