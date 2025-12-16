import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('figma_tokens')
export class FigmaToken {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'text' })
    accessToken: string; // Should be encrypted

    @Column({ type: 'text', nullable: true })
    refreshToken: string | null; // Should be encrypted

    @Column({ type: 'timestamp' })
    expiresAt: Date;

    @Column({ default: true })
    isActive: boolean;

    @Column()
    userId: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relations
    @ManyToOne(() => User, (user) => user.figmaTokens)
    @JoinColumn({ name: 'userId' })
    user: User;
}
