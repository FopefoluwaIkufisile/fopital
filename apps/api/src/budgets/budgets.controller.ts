import {
  Controller,
  Body,
  Post,
  Request,
  UseGuards,
  Patch,
  Get,
  Param,
  Delete,
} from '@nestjs/common';
import { BudgetsService } from './budgets.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CreateBudgetDto } from './dto/createbudget.dto';
import { UpdateBudgetDto } from './dto/updatebudget.dto';

interface RequestWithUser {
  user: { userId: string; email: string };
}

@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  async createBudget(
    @Request() req: RequestWithUser,
    @Body() body: CreateBudgetDto,
  ) {
    return this.budgetsService.createBudget(req.user.userId, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAllBudgets(@Request() req: RequestWithUser) {
    return this.budgetsService.getAllBudgets(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getBudget(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.budgetsService.getSpecificBudget(req.user.userId, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateBudget(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: UpdateBudgetDto,
  ) {
    return this.budgetsService.updateSpecificBudget(req.user.userId, id, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteBudget(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.budgetsService.deleteSpecificBudget(req.user.userId, id);
  }
}
