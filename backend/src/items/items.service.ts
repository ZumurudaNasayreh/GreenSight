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
 import { plant_diseases } from '../items/plant_diseases.json';
 import { normalizeDiseaseName } from '../utils/normalize-disease-name';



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

  async findAllFertilizers(user_id): Promise<Fertilizer[]> {
    return await this.fertilizersRepo
      .createQueryBuilder('f')
      .leftJoin(
        'save_item',
        's',
        's.item_id = f.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: user_id, type: "fertilizer" }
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
          'f.type AS type',
          'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
        ])
      .getRawMany();
  }

  async findAllPlants(user_id): Promise<any[]> {
    return await this.plantsRepo
      .createQueryBuilder('p')
      .leftJoin(
        'save_item',
        's',
        's.item_id = p.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: user_id, type: "plant" }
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
          'p.type AS type',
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
        .where('f.updatedAt > :date', { date })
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
          'f.type AS type',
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
      .where('p.updatedAt > :date', { date })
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
        'p.type AS type',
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
    } else {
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

  async unSave(userId: number, itemId: number): Promise<boolean> {
    const deleteResult = await this.saveItemRepo.delete({
      user: { id: userId },
      item_id: itemId,
    });

    return (deleteResult.affected ?? 0) > 0;
  }





async findAllDeletedItems(user_id: number) {
  const [fertilizers, plants] = await Promise.all([
    this.fertilizersRepo
      .createQueryBuilder('f')
      .leftJoin(
        'save_item',
        's',
        's.item_id = f.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: user_id, type: 'fertilizer' }
      )
      .where('f.isDeleted = :isDeleted', { isDeleted: true })
      .select([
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
        'f.type AS type',
        'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
      ])
      .getRawMany(),

    this.plantsRepo
      .createQueryBuilder('p')
      .leftJoin(
        'save_item',
        's',
        's.item_id = p.id AND s.user_id = :uid AND s.item_type = :type',
        { uid: user_id, type: 'plant' }
      )
      .where('p.isDeleted = :isDeleted', { isDeleted: true })
      .select([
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
        'p.type AS type',
        'CASE WHEN s.id IS NULL THEN false ELSE true END AS is_saved',
      ])
      .getRawMany(),
  ]);

  return [...fertilizers, ...plants];
}





  async findUpdatedAfterDelete(date: Date) {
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

  async getUserSavedItems(userId: number): Promise<any[]> {
    const result = await this.saveItemRepo.query(
      `
   SELECT
  si.item_type,
  CASE 
    WHEN si.item_type = 'plant' THEN json_build_object(
      'id', p.id,
      'name', p.name,
      'age', p.age,
      'climate', p.climate,
      'substrate', p.substrate,
      'temperatures', p.temperatures,
      'productiontime', p."productionTime",
      'profit', p.profit,
      'humidity', p.humidity,
      'img', p.img,
      'catagory', p.catagory,
      'isdeleted', p."isDeleted",
      'updatedat', p."updatedAt",
      'type', p.type
    )
    WHEN si.item_type = 'fertilizer' THEN json_build_object(
      'id', f.id,
      'name', f.name,
      'symptoms', f.symptoms,
      'chemical_formula', f.chemical_formula,
      'approximate_proportions', f.approximate_proportions,
      'solubility', f.solubility,
      'common_form', f.common_form,
      'indications', f.indications,
      'application', f.application,
      'img', f.img,
      'catagory', f.catagory,
      'isdeleted', f."isDeleted",
      'updatedat', f."updatedAt",
      'type', f.type
    )
  END AS item
FROM save_item si
LEFT JOIN plants p
  ON si.item_id = p.id AND si.item_type = 'plant'
LEFT JOIN fertilizers f
  ON si.item_id = f.id AND si.item_type = 'fertilizer'
WHERE si.user_id = $1
  AND (
    (si.item_type = 'plant' AND p."isDeleted" = false)
    OR
    (si.item_type = 'fertilizer' AND f."isDeleted" = false)
  )
ORDER BY si.id DESC;
    `,
      [userId],
    );

    return result.map((row: any) => ({
      ...row.item,
      is_saved: true,
    }));
  }






  


  
  async identifyPlant(file: Express.Multer.File): Promise<any> {
    if (!file) throw new BadRequestException('الصورة مطلوبة');

    try {
      // 1️⃣ تجهيز البيانات لإرسالها
      const formData = new FormData();
      formData.append('image', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      // 2️⃣ إرسال الطلب إلى FastAPI
      const response = await axios.post(
        'http://localhost:8001/predict',
        formData,
        {
          headers: formData.getHeaders(),
          responseType: 'json', // نطلب من Axios محاولة التحويل لـ JSON تلقائياً
        }
      );

      // 3️⃣ معالجة الرد (Handling String or Object)
      let rawData = response.data;
      
      // إذا كان الرد الكلي عبارة عن String قم بتحويله
      if (typeof rawData === 'string') {
        try {
          rawData = JSON.parse(rawData);
        } catch (e) {
          throw new BadRequestException('فشل في تحليل رد سيرفر الذكاء الاصطناعي');
        }
      }

      // استخراج الـ output
      let aiResult = rawData.output;

      // إذا كان الـ output نفسه بداخل الـ JSON عبارة عن String
      if (typeof aiResult === 'string') {
        try {
          aiResult = JSON.parse(aiResult);
        } catch (e) {
          // إذا فشل التحويل، ربما هو نص عادي، نتركه كما هو
        }
      }

      

      // 4️⃣ التأكد من وجود البيانات المطلوبة قبل التشغيل
      if (!aiResult || typeof aiResult !== 'object' || !aiResult.disease) {
        throw new BadRequestException('لم يتم استلام تفاصيل المرض بشكل صحيح من النموذج');
      }

      // 5️⃣ تحويل اسم المرض لـ Key (استخدام normalizeDiseaseName)
      const diseaseKey = normalizeDiseaseName(aiResult.disease);


      // 6️⃣ جلب تفاصيل المرض من الملف المحلي (افترضنا وجود plant_diseases)
      const diseaseInfo = plant_diseases[diseaseKey];

   // نستخدم اسم المرض كـ "مفتاح" ديناميكي للـ Object
return {
  data: diseaseInfo ? { ...diseaseInfo } : null
};

    } catch (error) {
      console.error('Error identifying plant:', error.response?.data || error.message);
      throw new BadRequestException('حدث خطأ أثناء التواصل مع نموذج الذكاء الاصطناعي');
    }
  }

 
}


