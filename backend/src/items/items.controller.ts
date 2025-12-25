import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  BadRequestException,
  Req,
  UseGuards,
  Get,
  Query,
  Patch,
  SetMetadata,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import { extname } from 'path';
import * as fs from 'fs';
import { ItemsService } from './items.service';
import { User } from 'src/users/user.entity';
import { AuthRolesGuard } from '../guards/auth-roles.guard';
import { Roles } from '../users/decorators/user-role.decorator';
import { CURRENT_USER_KEY } from "../utils/constants"
import { SaveItem, ItemType } from './SaveItems.entity';
import { SaveItemDto } from './dtos/SaveItem.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody, ApiQuery, } from '@nestjs/swagger';





@Controller('api/items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService,

  ) { }

  // @Roles(true)
  // @UseGuards(AuthRolesGuard)
  @UseInterceptors(FileInterceptor('img', { storage: multer.memoryStorage() }))
  @Post('upload')
  async uploadItem(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
    @Req() req,
  ) {

    if (!file) throw new BadRequestException('الصورة مطلوبة');
    if (!body.type) throw new BadRequestException('type is required');

    const type = body.type.trim();
    console.log(body);


    const folderPath = `./public/assets/${type}`;
    if (!fs.existsSync(folderPath)) {
      throw new BadRequestException(`مجلد ${type} غير موجود`);
    }


    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${folderPath}/${fileName}`;


    fs.writeFileSync(filePath, file.buffer);

    const imageUrl = `http://localhost:5000/assets/${type}/${fileName}`;
    const admin: User = req.user;

    const data = { ...body, img: imageUrl };

    if (type === 'fertilizer') {
      return this.itemsService.addFertilizer(data, admin);
    }

    if (type === 'plant') {
      return this.itemsService.addPlant(data, admin);
    }

    throw new BadRequestException('نوع العنصر غير معروف');
  }


  // @UseGuards(AuthRolesGuard)
  @Get('plants')
  async getPlants(@Query('user_id') userId: number, @Query('since') since?: string) {
    const lastUpdated = since ? new Date(since) : null;

    const plants = lastUpdated
      ? await this.itemsService.findUpdatedAfter(lastUpdated, 'plants', userId)
      : await this.itemsService.findAllPlants(userId);

    const latest = await this.itemsService.findLatestUpdateTime('plants');
    return {
      plants,
      last_updated: latest,
    };
  }

  @UseGuards(AuthRolesGuard)
  @Get('fertilizers')
  async getFertilizers(@Query('user_id') userId: number, @Query('since') since?: string) {
    const lastUpdated = since ? new Date(since) : null;


    const fertilizers = lastUpdated
      ? await this.itemsService.findUpdatedAfter(lastUpdated, 'fertilizers', userId)
      : await this.itemsService.findAllFertilizers(userId);

    const latest = await this.itemsService.findLatestUpdateTime('fertilizers');
    console.log(fertilizers);
    console.log(lastUpdated);
    return {
      fertilizers,
      last_updated: latest,
    };
  }

  @UseGuards(AuthRolesGuard)
  @SetMetadata('isAdmin', true)
  @Post('delete')
  async istDelete(
    @Body('itemIds') itemIds: number[],
    @Body('itemType') itemType: 'fertilizer' | 'plant'
  ) {
    if (itemIds) {
      return this.itemsService.Delete(itemIds, itemType);
    }
    return false;
  }

  @UseGuards(AuthRolesGuard)
  @SetMetadata('isAdmin', true)
  @Post('unDelete')
  async unDelete(
    @Body('itemIds') itemIds: number[],
    @Body('itemType') itemType: 'fertilizer' | 'plant'
  ) {
    if (itemIds) {
      return this.itemsService.unDelete(itemIds, itemType);
    }
    return false;
  }

  @UseGuards(AuthRolesGuard)
  @Post('save')
  async Save(@Body() body: SaveItemDto) {
    return this.itemsService.save(body.userId, body.itemId, body.itemType);
  }


  @UseGuards(AuthRolesGuard)
  @Post('unSave')
  async unSave(@Body() body): Promise<boolean> {
    return this.itemsService.unSave(body.userId, body.itemId);
  }




  @UseGuards(AuthRolesGuard)
  @SetMetadata('isAdmin', true)
  @Get('deletedFertilizers')
  async getFertilizersDelete(@Query('since') since?: string) {
    const lastUpdated = since ? new Date(since) : null;

    const fertilizers = lastUpdated
      ? await this.itemsService.findUpdatedAfterDelete(lastUpdated, 'fertilizers')
      : await this.itemsService.findAllDelete('fertilizers');

    const latest = await this.itemsService.findLatestUpdateTime('fertilizers');
    return {
      fertilizers,
      last_updated: latest,
    };
  }

  @UseGuards(AuthRolesGuard)
  @SetMetadata('isAdmin', true)
  @Get('deletedPlants')
  async getPlantsDelete(@Query('since') since?: string) {
    const lastUpdated = since ? new Date(since) : null;

    const fertilizers = lastUpdated
      ? await this.itemsService.findUpdatedAfterDelete(lastUpdated, 'plants')
      : await this.itemsService.findAllDelete('plants');

    const latest = await this.itemsService.findLatestUpdateTime('plants');
    return {
      fertilizers,
      last_updated: latest,
    };
  }


  @UseGuards(AuthRolesGuard)
  @Get('myItems')
  async getMySavedItems(@Query('user_id') userId: number) {
    const myItems = await this.itemsService.getUserSavedItems(userId);
    console.log("###############################");
    console.log(myItems);
    console.log("###############################");
    return { myItems }
  }

  @ApiOperation({ summary: 'Upload a plant image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        img: {
          type: 'string',
          format: 'binary',
          description: 'Item image',
        }
      },
      required: ['img'],
    },
  })
  @ApiOperation({ summary: 'Upload a plant image for identification' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        img: { type: 'string', format: 'binary', description: 'Plant image' },
      },
      required: ['img'],
    },
  })
  @UseInterceptors(
    FileInterceptor('img', {
      storage: multer.memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return cb(new BadRequestException('الملف يجب أن يكون صورة'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  @Post('identify-plant')
  async identifyPlant(@UploadedFile() file: Express.Multer.File, @Body() body: any) {
    return this.itemsService.identifyPlant(file);
  }


}

