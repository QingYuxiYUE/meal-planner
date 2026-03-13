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
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body('items') items: ShoppingItem[],
  ) {
    return this.service.updateItems(req.user.id, id, items);
  }

  @Patch(':id/complete')
  complete(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.service.complete(req.user.id, id);
  }
}
