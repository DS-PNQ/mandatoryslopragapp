import studyJson from '../../generated/study.json';
import type {StudyBank} from './bank';

const bank = studyJson as unknown as StudyBank;

export function getStudyBank(): StudyBank {
  return bank;
}
