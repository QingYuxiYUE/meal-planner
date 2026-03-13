import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RecipesService } from './recipes.service';

@Controller('recipes')
@UseGuards(JwtAuthGuard)
export class RecipesController {
  constructor(private service: RecipesService) {}

  @Get('recommend')
  recommend(@Request() req: { user: { id: string } }) {
    return this.service.recommend(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post('cook/:id')
  cook(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.service.cook(req.user.id, id);
  }
}
