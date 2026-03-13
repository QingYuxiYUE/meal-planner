import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PreferencesService, FlavorTag } from './preferences.service';

@Controller('preferences')
@UseGuards(JwtAuthGuard)
export class PreferencesController {
  constructor(private service: PreferencesService) {}

  @Get()
  get(@Request() req: { user: { id: string } }) {
    return this.service.get(req.user.id);
  }

  @Put()
  update(@Request() req: { user: { id: string } }, @Body('flavorTags') flavorTags: FlavorTag[]) {
    return this.service.update(req.user.id, flavorTags);
  }
}
