import {
  Body,
  Controller,
  Post,
  Get,
  Request,
  Patch,
  Param,
  UseGuards,
  Delete,
  Query,
} from '@nestjs/common';
import { CreateAccountDto } from './dto/createaccount.dto';
import { AccountsService } from './accounts.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { UpdateAccountDto } from './dto/updateaccount.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

interface RequestWithUser extends Request {
  user: { userId: string; email: string };
}

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Body() body: CreateAccountDto,
    @Request() req: RequestWithUser,
  ) {
    return this.accountsService.createAccount(req.user.userId, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async get(@Request() req: RequestWithUser) {
    return this.accountsService.getAllAccounts(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.accountsService.getAccount(req.user.userId, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateOne(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: UpdateAccountDto,
  ) {
    return this.accountsService.updateAccount(req.user.userId, id, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteOne(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Query('force') force: string,
  ) {
    return this.accountsService.deleteAccount(
      req.user.userId,
      id,
      force === 'true',
    );
  }
}
