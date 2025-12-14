import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThan, Repository } from 'typeorm';
import { Fertilizer } from './Fertilizers.entity';
import { Plant } from "./Plant.entity";
import { User } from 'src/users/user.entity';
import { AddFertilizersDto } from './dtos/add-Fertilizers.dto';
import { AddPlantsDto } from "./dtos/add-Plants.dto";
import { SaveItem, ItemType } from './SaveItems.entity';
import FormData from 'form-data';

import axios from 'axios';


@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Fertilizer)
    private readonly fertilizersRepo: Repository<Fertilizer>,

    @InjectRepository(Plant)
    private readonly plantsRepo: Repository<Plant>,
    @InjectRepository(SaveItem)
    private readonly saveItemRepo: Repository<SaveItem>,
  ) { }


  async addFertilizer(data: any, admin: User) {
    const fertilizer = this.fertilizersRepo.create({
      name: data.name,
      catagory: data.catagory,
      img: data.img,
      chemical_formula: data.chemical_formula,
      approximate_proportions: data.approximate_proportions,
      solubility: data.solubility,
      common_form: data.common_form,
      indications: data.indications,
      application: data.application,
      symptoms: data.symptoms,

      isDeleted: false,
    });

    return await this.fertilizersRepo.save(fertilizer);
  }


  async addPlant(data: any, admin: User) {
    const plant = this.plantsRepo.create({
      name: data.name,
      age: data.age,
      climate: data.climate,
      substrate: data.substrate,
      img: data.img,
      temperatures: data.temperatures,
      productionTime: data.productionTime,
      humidity: data.humidity,
      profit: data.profit,
      catagory: data.catagory,

      isDeleted: false,
    });

    return await this.plantsRepo.save(plant);
  }

  async findAllFertilizers(): Promise<Fertilizer[]> {
    // return this.fertilizersRepo.find({ order: { id: 'ASC' } });
    return await this.fertilizersRepo
      .createQueryBuilder('f')
      .leftJoin(
        'save_item',
        's',
        's.item_id = f.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: 4, type: "fertilizer" }
      )
      .select(
        [
          'f.id AS id',
          'f.name AS name',
          'f.symptoms AS symptoms',
          'f.chemical_formula AS chemical_formula',
          'f.approximate_proportions AS approximate_proportions',
          'f.solubility AS solubility',
          'f.common_form AS common_form',
          'f.indications AS indications',
          'f.updatedAt AS updatedAt',
          'f.application AS application',
          'f.img AS img',
          'f.catagory AS catagory',
          'f.isDeleted AS isDeleted',
          'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
        ])
      .getRawMany();
  }

  async findAllPlants(): Promise<any[]> {
    // return this.plantsRepo.find({ order: { id: 'ASC' } });
    return await this.plantsRepo
      .createQueryBuilder('p')
      .leftJoin(
        'save_item',
        's',
        's.item_id = p.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: 4, type: "plant" }
      )
      .select(
        [
          'p.id AS id',
          'p.name AS name',
          'p.age AS age',
          'p.climate AS climate',
          'p.substrate AS substrate',
          'p.temperatures AS temperatures',
          'p.productionTime AS productionTime',
          'p.profit AS profit',
          'p.updatedAt AS updatedAt',
          'p.humidity AS humidity',
          'p.img AS img',
          'p.catagory AS catagory',
          'p.isDeleted AS isDeleted',
          'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
        ])
      .getRawMany();
  }
  async findUpdatedAfter(date: Date, type: string, userId: number) {

    if (type === 'fertilizers') {
      return await this.fertilizersRepo
        .createQueryBuilder('f')
        .leftJoin(
          'save_item',
          's',
          's.item_id = f.id AND s.user_id = :uid AND s.item_type = :type',
          { uid: userId, type: 'fertilizer' }
        )
        .where('f.updatedAt > :date OR f.isDeleted = true', { date })
        .select([
          'f.id AS id',
          'f.name AS name',
          'f.catagory AS catagory',
          'f.img AS img',
          'f.chemical_formula AS chemical_formula',
          'f.approximate_proportions AS approximate_proportions',
          'f.solubility AS solubility',
          'f.common_form AS common_form',
          'f.indications AS indications',
          'f.application AS application',
          'f.symptoms AS symptoms',
          'f.updatedAt AS updatedAt',
          'f.isDeleted AS isDeleted',
          'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
        ])
        .getRawMany();
    }

    return await this.plantsRepo
      .createQueryBuilder('p')
      .leftJoin(
        'save_item',
        's',
        's.item_id = p.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: userId, type: 'plant' }
      )
      .where('p.updatedAt > :date OR p.isDeleted = true', { date })
      .select([
        'p.id AS id',
        'p.name AS name',
        'p.age AS age',
        'p.climate AS climate',
        'p.substrate AS substrate',
        'p.img AS img',
        'p.temperatures AS temperatures',
        'p.productionTime AS productionTime',
        'p.humidity AS humidity',
        'p.profit AS profit',
        'p.catagory AS catagory',
        'p.updatedAt AS updatedAt',
        'p.isDeleted AS isDeleted',
        'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
      ])
      .getRawMany();
  }


  async findLatestUpdateTime(type: String) {
    const latest = type == "fertilizers" ?
      await this.fertilizersRepo.find({
        order: { updatedAt: 'DESC' },
        take: 1,
      }) :
      await this.plantsRepo.find({
        order: { updatedAt: 'DESC' },
        take: 1,
      });
    return latest[0]?.updatedAt ?? new Date();
  }

  async Delete(
    ids: number[],
    type: 'fertilizer' | 'plant'
  ): Promise<any> {
    let repo;

    if (type === 'fertilizer') {
      repo = this.fertilizersRepo;
    } else if (type === 'plant') {
      repo = this.plantsRepo;
    }

    return await repo.update(
      { id: In(ids) },
      { isDeleted: true },
    );
  }


  async unDelete(
    ids: number[],
    type: 'fertilizer' | 'plant'
  ): Promise<any> {
    let repo;

    if (type === 'fertilizer') {
      repo = this.fertilizersRepo;
    } else if (type === 'plant') {
      repo = this.plantsRepo;
    }

    return await repo.update(
      { id: In(ids) },
      { isDeleted: false },
    );
  }
  async save(userId: number, itemId: number, itemType: ItemType) {
    const saveItem = this.saveItemRepo.create({
      user: { id: userId },
      item_id: itemId,
      item_type: itemType,
    });

    return await this.saveItemRepo.save(saveItem);
  }

  async unSave(userId: number, itemId: number, itemType: ItemType): Promise<boolean> {
    const deleteResult = await this.saveItemRepo.delete({
      user: { id: userId },
      item_id: itemId,
      item_type: itemType,
    });

    return (deleteResult.affected ?? 0) > 0;
  }


  async findAllDelete(type: String) {
    if (type === 'fertilizers')
      return this.fertilizersRepo.find({
        where: { isDeleted: true },
      });
    return this.plantsRepo.find({
      where: { isDeleted: true },
    });
  }
  async findUpdatedAfterDelete(date: Date, type: String) {
    if (type === 'fertilizers')
      return this.fertilizersRepo.find({
        where: [{ updatedAt: MoreThan(date) },
        { isDeleted: false },
        ],
      });
    return this.plantsRepo.find({
      where: [{ updatedAt: MoreThan(date) },
      { isDeleted: false },
      ],
    });
  }
  async getUserSavedItemsByUser(userId: number) {
    return await this.saveItemRepo.query(
      `
      SELECT *
      FROM save_item si
      LEFT JOIN plants p ON (si.item_id = p.id AND si.item_type = 'plant')
      LEFT JOIN fertilizers f ON (si.item_id = f.id AND si.item_type = 'fertilizer')
      WHERE si.user_id = $1
      `,
      [userId],
    );
  }
  async identifyPlant(file: Express.Multer.File): Promise<any> {
    if (!file) throw new BadRequestException('الصورة مطلوبة');

    const formData = new FormData();
    formData.append('image', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    try {
      const response = await axios.post('http://localhost:8000/predict', formData, {
        headers: {
          ...formData.getHeaders(),
        },
      });
      return response.data;
    } catch (error) {
      throw new BadRequestException('خطأ في التعرف على النبات');
    }
  }
  
}
