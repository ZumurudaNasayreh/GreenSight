import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from "typeorm";
import { SaveItem } from "src/items/SaveItems.entity";
import { RefreshToken } from "./refresh_token.entity";
import { PasswordResetCode } from "./password-reset-code.entity";

// src/users/user.entity.ts

@Entity({ name: 'users' })
export class User {
   @PrimaryGeneratedColumn()
   id: number;
   @Column({ type: "varchar", length: "150", nullable: false })
   userName: string;
   @Column({ type: "varchar", length: "250", unique: true })
   email: string;
   @Column()
   password: string;
   @Column({ nullable: true, default: null })
   img: string;
   @Column({ type: "boolean", default: false })
   isAdmin: boolean;
   @OneToMany(() => RefreshToken, token => token.user)
   refreshToken: RefreshToken;
   @OneToMany(() => PasswordResetCode, code => code.user)
   resetCodes: PasswordResetCode[];
   @OneToMany(() => SaveItem, saveItem => saveItem.user)
   saveItems: SaveItem[];
}

