import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Response } from './response.entity';
import { Question } from './question.entity';
import { Option } from './option.entity';

@Entity('answers')
export class Answer {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Response, (r) => r.answers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'responseId' })
  response: Response;

  @Column()
  responseId: number;

  @ManyToOne(() => Question, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'questionId' })
  question: Question;

  @Column()
  questionId: number;

  @ManyToOne(() => Option, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'optionId' })
  option: Option;

  @Column({ nullable: true })
  optionId: number;

  @Column({ type: 'text', nullable: true })
  textValue: string;

  @Column({ type: 'int', nullable: true })
  numericValue: number;
}
