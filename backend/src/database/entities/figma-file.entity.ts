import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index,
} from 'typeorm';
import { User } from './user.entity';
import { GenerationJob } from './generation-job.entity';

@Entity('figma_files')
export class FigmaFile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index()
    @Column()
    fileKey: string;

    @Column()
    fileName: string;

    @Column({ nullable: true })
    fileUrl: string;

    @Column({ type: 'jsonb' })
    rawJson: Record<string, any>;

    @Column({ type: 'jsonb', nullable: true })
    parsedTokens: Record<string, any>;

    @Column({ type: 'timestamp', nullable: true })
    lastSyncedAt: Date;

    @Column()
    userId: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relations
    @ManyToOne(() => User, (user) => user.figmaFiles)
    @JoinColumn({ name: 'userId' })
    user: User;

    @OneToMany(() => GenerationJob, (job) => job.figmaFile)
    generationJobs: GenerationJob[];
}
