import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IngredientsService } from './ingredients.service';
import { CreateIngredientDto } from './dto/create-ingredient.dto';
import { UpdateIngredientDto } from './dto/update-ingredient.dto';

@Controller('ingredients')
@UseGuards(JwtAuthGuard)
export class IngredientsController {
  constructor(private service: IngredientsService) {}

  @Get()
  findAll(@Request() req: { user: { id: string } }) {
    return this.service.findAll(req.user.id);
  }

  @Post()
  create(@Request() req: { user: { id: string } }, @Body() dto: CreateIngredientDto) {
    return this.service.create(req.user.id, dto);
  }

  @Patch(':id')
  update(@Request() req: { user: { id: string } }, @Param('id') id: string, @Body() dto: UpdateIngredientDto) {
    return this.service.update(req.user.id, id, dto);
  }

  @Delete(':id')
  remove(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.service.remove(req.user.id, id);
  }

  @Patch(':id/deduct')
  deduct(@Request() req: { user: { id: string } }, @Param('id') id: string, @Body('amount') amount: number) {
    return this.service.deduct(req.user.id, id, amount);
  }
}
