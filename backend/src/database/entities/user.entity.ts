import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { FigmaFile } from './figma-file.entity';
import { FigmaToken } from './figma-token.entity';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    figmaUserId: string;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relations
    @OneToMany(() => FigmaFile, (file) => file.user)
    figmaFiles: FigmaFile[];

    @OneToMany(() => FigmaToken, (token) => token.user)
    figmaTokens: FigmaToken[];
}
