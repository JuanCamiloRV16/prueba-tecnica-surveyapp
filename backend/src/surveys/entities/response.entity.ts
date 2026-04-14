import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Survey } from './survey.entity';
import { Answer } from './answer.entity';

@Entity('responses')
export class Response {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  respondentName: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Survey, (s) => s.responses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'surveyId' })
  survey: Survey;

  @Column()
  surveyId: number;

  @OneToMany(() => Answer, (a) => a.response, { cascade: true })
  answers: Answer[];
}
