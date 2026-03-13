import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ShoppingService, ShoppingItem } from './shopping.service';

@Controller('shopping')
@UseGuards(JwtAuthGuard)
export class ShoppingController {
  constructor(private service: ShoppingService) {}

  @Get()
  findAll(@Request() req: { user: { id: string } }) {
    return this.service.findAll(req.user.id);
  }

  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body('items') items: ShoppingItem[],
  ) {
    return this.service.create(req.user.id, items);
  }

  @Patch(':id/items')
  updateItems(
    @Param('id') id: string,
    @Body('items') items: ShoppingItem[],
  ) {
    return this.service.updateItems(id, items);
  }

  @Patch(':id/complete')
  complete(@Param('id') id: string) {
    return this.service.complete(id);
  }
}
