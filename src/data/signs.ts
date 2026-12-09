import type { SignId } from '../components/RoadSign';

/** Every distinct sign the app draws, with its description for screen readers. */
export const SIGN_LABELS: Record<SignId, string> = {
  stop: 'Stop sign: red octagon with white letters',
  yield: 'Yield sign: red and white downward-pointing triangle',
  crossroad: 'Crossroad warning sign: yellow diamond with a cross symbol',
  roadWork: 'Road Work Ahead sign: orange diamond',
  school: 'School sign: yellow-green pentagon with two walking children',
  rrAdvance: 'Railroad advance warning sign: round yellow sign with an X and RR',
  crossbuck: 'Railroad crossbuck: white X-shaped sign',
  crossbuckTracks: 'Railroad crossbuck with a 2 TRACKS sign below it',
  pennant: 'No Passing Zone sign: yellow pennant pointing right',
  speedLimit: 'Speed Limit 45 sign: white vertical rectangle',
  guide: 'Green guide sign showing a city and distance',
  service: 'Blue service sign with a hospital H',
  recreation: 'Brown recreation sign pointing to a state park',
  stopAhead: 'Stop Ahead sign: yellow diamond with a stop sign symbol and arrow',
  signalAhead: 'Signal Ahead sign: yellow diamond with a traffic light',
  addedLane: 'Added Lane sign: yellow diamond with two lanes side by side',
  merge: 'Merge sign: yellow diamond with a lane joining from the side',
  endDivided: 'End Divided Roadway sign: yellow diamond with two roadways coming together',
  laneEnds: 'Lane Ends sign: yellow diamond with the right lane narrowing into the left',
  curve: 'Curve sign: yellow diamond with a curved arrow',
  reverseTurn: 'Reverse Turn sign: yellow diamond with a sharp bend one way, then the other',
  curveAdvisory: 'Curve sign with a 35 mph advisory speed plate below it',
  chevron: 'Chevron sign: yellow with a black arrow-shaped stripe',
  slowMoving: 'Slow-moving vehicle emblem: orange triangle with a red border',
  softShoulder: 'Soft Shoulder warning sign',
  tIntersection: 'T Intersection Ahead sign: yellow diamond with a T shape',
  sideRoadRR: 'Side Road Railroad Crossing sign: yellow diamond with a road, side road and tracks',
  noLeftTurn: 'No Left Turn sign: red circle and slash over a left-turn arrow',
  wrongWay: 'Wrong Way sign: red rectangle with white letters',
  laneControl: 'Lane control sign with an arrow for each lane',
  keepRight: 'Keep Right sign: an arrow passing to the right of an island',
  laneClosed: 'Right Lane Closed Ahead sign: orange diamond',
  flagger: 'Flagger Ahead sign: orange diamond with a person holding a flag',
  i35: 'Interstate 35 shield',
  i70: 'Interstate 70 shield',
  i270: 'Interstate 270 shield',
  i170: 'Interstate 170 shield',
};

export interface QuestionSign {
  sign: SignId;
  /**
   * 'before': show with the question (the question already names the sign).
   * 'after': show only with the answer, because the drawing would give the answer away.
   */
  when: 'before' | 'after';
}

const b = (sign: SignId): QuestionSign => ({ sign, when: 'before' });
const a = (sign: SignId): QuestionSign => ({ sign, when: 'after' });

/** Which sign each road-sign question shows. Questions without an entry show no drawing. */
export const QUESTION_SIGNS: Record<string, QuestionSign> = {
  'mo-ch07-015': a('stop'),
  'mo-ch07-016': a('yield'),
  'mo-ch07-017': b('crossroad'),
  'mo-ch07-018': a('school'),
  'mo-ch07-019': a('rrAdvance'),
  'mo-ch07-020': a('pennant'),
  'mo-ch07-021': a('speedLimit'),
  'mo-ch07-022': a('guide'),
  'mo-ch07-023': b('crossroad'),
  'mo-ch07-024': a('roadWork'),
  'mo-ch07-025': a('guide'),
  'mo-ch07-026': a('service'),
  'mo-ch07-027': a('recreation'),
  'mo-ch07-028': a('school'),
  'mo-ch07-029': a('stop'),
  'mo-ch07-030': b('stopAhead'),
  'mo-ch07-031': b('signalAhead'),
  'mo-ch07-032': a('school'),
  'mo-ch07-033': b('addedLane'),
  'mo-ch07-034': b('merge'),
  'mo-ch07-035': b('endDivided'),
  'mo-ch07-036': b('laneEnds'),
  'mo-ch07-037': b('curve'),
  'mo-ch07-038': b('reverseTurn'),
  'mo-ch07-039': b('curveAdvisory'),
  'mo-ch07-040': b('chevron'),
  'mo-ch07-041': b('slowMoving'),
  'mo-ch07-042': b('softShoulder'),
  'mo-ch07-043': b('tIntersection'),
  'mo-ch07-044': b('sideRoadRR'),
  'mo-ch07-045': b('noLeftTurn'),
  'mo-ch07-046': a('stop'),
  'mo-ch07-047': b('stop'),
  'mo-ch07-048': b('stop'),
  'mo-ch07-049': b('yield'),
  'mo-ch07-050': b('wrongWay'),
  'mo-ch07-051': b('laneControl'),
  'mo-ch07-052': b('speedLimit'),
  'mo-ch07-058': b('keepRight'),
  'mo-ch07-059': b('rrAdvance'),
  'mo-ch07-062': b('crossbuck'),
  'mo-ch07-063': a('crossbuckTracks'),
  'mo-ch07-066': a('roadWork'),
  'mo-ch07-067': b('laneClosed'),
  'mo-ch07-068': b('flagger'),
  'mo-ch07-070': a('guide'),
  'mo-ch07-071': a('service'),
  'mo-ch07-072': b('i35'),
  'mo-ch07-073': b('i70'),
  'mo-ch07-074': b('i270'),
  'mo-ch07-075': b('i170'),
};
