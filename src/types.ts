export interface Question {
  id: string;
  chapter: number;
  chapterTitle: string;
  page: number;
  category: string;
  question: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  onClassFTest: boolean;
}

export interface QuestionBank {
  source: string;
  sourceUrl: string;
  generated: string;
  count: number;
  questions: Question[];
}

/** A question as shown on screen: choices reshuffled, correct answer tracked by text. */
export interface PreparedQuestion {
  question: Question;
  choices: string[];
  correctText: string;
}

export interface ChapterInfo {
  chapter: number;
  title: string;
  categories: string[];
  count: number;
}
