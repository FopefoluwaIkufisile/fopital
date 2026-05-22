import {
  Controller,
  UseGuards,
  Body,
  Post,
  Get,
  Patch,
  Param,
  Delete,
  Request,
} from '@nestjs/common';
import { SavingsGoalsService } from './savings-goals.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CreateSavingsGoalsDto } from './dto/createsavingsgoals.dto';
import { UpdateSavingsGoalsDto } from './dto/updatesavingsgoals.dto';

interface RequestWithUser {
  user: { userId: string; email: string };
}

@Controller('savings-goals')
export class SavingsGoalsController {
  constructor(private readonly savingsgoalservice: SavingsGoalsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  async createSavingsGoal(
    @Request() req: RequestWithUser,
    @Body() body: CreateSavingsGoalsDto,
  ) {
    return this.savingsgoalservice.createSavingGoal(req.user.userId, body);
  }
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('/account/:accountId')
  async createSavingsGoalForAccount(
    @Request() req: RequestWithUser,
    @Body() body: CreateSavingsGoalsDto,
    @Param('accountId') accountId: string,
  ) {
    return this.savingsgoalservice.createSavingGoal(
      req.user.userId,
      body,
      accountId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAllSavingsGoals(@Request() req: RequestWithUser) {
    return this.savingsgoalservice.getAllSavingsGoalsForUser(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('/account/:accountId')
  async getAllSavingsGoalsPerAccount(
    @Request() req: RequestWithUser,
    @Param('accountId') accountId: string,
  ) {
    return this.savingsgoalservice.getAllSavingsGoalsForAccount(
      req.user.userId,
      accountId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getSavingGoal(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
  ) {
    return this.savingsgoalservice.getSpecificSavingsGoal(req.user.userId, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateSavingsGoal(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: UpdateSavingsGoalsDto,
  ) {
    return this.savingsgoalservice.updateSpecificSavingsGoal(
      req.user.userId,
      id,
      body,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteSavingsGoal(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
  ) {
    return this.savingsgoalservice.deleteSpecificSavingsGoal(
      req.user.userId,
      id,
    );
  }
}
