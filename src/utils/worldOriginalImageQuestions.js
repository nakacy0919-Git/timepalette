import rows from '../data/world-games/originalQuizImageQuestions.json' with {type:'json'};
import wave13Rows from '../data/world-games/originalQuizImageQuestionsWave13.json' with {type:'json'};
import wave14Rows from '../data/world-games/originalQuizImageQuestionsWave14.json' with {type:'json'};
import wave15Rows from '../data/world-games/originalQuizImageQuestionsWave15.json' with {type:'json'};
import wave16Rows from '../data/world-games/originalQuizImageQuestionsWave16.json' with {type:'json'};
import wave17Rows from '../data/world-games/originalQuizImageQuestionsWave17.json' with {type:'json'};
import wave18Rows from '../data/world-games/originalQuizImageQuestionsWave18.json' with {type:'json'};
import wave19Rows from '../data/world-games/originalQuizImageQuestionsWave19.json' with {type:'json'};
import wave20Rows from '../data/world-games/originalQuizImageQuestionsWave20.json' with {type:'json'};
import balancedChatARows from '../data/world-games/originalQuizImageQuestionsBalancedChatA.json' with {type:'json'};
import balancedChatA02Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA02.json' with {type:'json'};
import balancedChatA03Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA03.json' with {type:'json'};
import balancedChatA04Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA04.json' with {type:'json'};
import balancedChatA05Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA05.json' with {type:'json'};
import balancedChatA06Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA06.json' with {type:'json'};
import balancedChatA07Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA07.json' with {type:'json'};
import balancedChatA08Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA08.json' with {type:'json'};
import balancedChatA09Rows from '../data/world-games/originalQuizImageQuestionsBalancedChatA09.json' with {type:'json'};
import audit from '../data/world-games/originalQuizPhotoAudit.json' with {type:'json'};
import wave10Photos from '../data/world-games/originalQuizPhotoWave10.json' with {type:'json'};
import geographyPhotos from '../data/geography/photos197.json' with {type:'json'};
import {localPhoto,withOriginalQuizPhoto} from './worldOriginalQuizPhotos.js';
import {validQuestion} from './worldGameEngine.js';
import {hasEnglishQuestion} from './worldGameLanguage.js';
import {hasCompleteReadings} from './schoolQuestionBank.js';
// Reuse only a pinned, previously visually reviewed asset; no country or filename inference.
export function buildOriginalImageQuestions(countries){
 const codes=new Set(countries.map(c=>c.iso));
 return [...rows,...wave13Rows,...wave14Rows,...wave15Rows,...wave16Rows,...wave17Rows,...wave18Rows,...wave19Rows,...wave20Rows,...balancedChatARows,...balancedChatA02Rows,...balancedChatA03Rows,...balancedChatA04Rows,...balancedChatA05Rows,...balancedChatA06Rows,...balancedChatA07Rows,...balancedChatA08Rows,...balancedChatA09Rows].flatMap(r=>{
  if(!codes.has(r.country))return [];
  if(r.localPhotoPin){
   const pin=r.localPhotoPin;
   const photoMatches=p=>p?.sourceUrl===r.sourceUrl&&p.deliveryUrl===pin.deliveryUrl&&p.sha256===pin.sha256;
   const wavePhoto=wave10Photos[r.country];
   const p=photoMatches(wavePhoto)?wavePhoto:(geographyPhotos[r.country]||[]).find(photoMatches);
   const image=localPhoto(p,'place');if(!image)return [];
   const q={...r,origin:'TimePalette local geography photo quiz',subcategory:'photo_observation',photoQuestion:true,reviewStatus:'draft',gradeReview:'provisional',originalDraft:true,practiceDraft:true,gameEligible:false,requiresReading:false,sources:[r.contentSourceUrl,r.sourceUrl].filter(Boolean),image:{...image,stage:'question',auditStatus:'topic-metadata-reviewed',observationJa:r.observationJa,observationEn:r.observationEn}};
   return validQuestion(q)&&hasEnglishQuestion(q)&&(q.gradeBand!=='elementary'||hasCompleteReadings(q))?[q]:[];
  }
  const source=audit.entries[r.parentId];
  if(!source||source.country!==r.country||source.sourceUrl!==r.sourceUrl||source.photo?.visualReview!=='actual-image-viewed')return [];
  const parent=withOriginalQuizPhoto({id:r.parentId,country:r.country,prompt:source.prompt,translations:{en:{prompt:source.enPrompt}}});
  if(!parent.image||parent.image.sourceUrl!==r.sourceUrl)return [];
  const q={...r,origin:'TimePalette original image quiz',subcategory:'photo_observation',photoQuestion:true,reviewStatus:'draft',gradeReview:'provisional',originalDraft:true,practiceDraft:true,gameEligible:false,requiresReading:false,sources:[r.sourceUrl],image:{...parent.image,stage:'question',observationJa:r.observationJa,observationEn:r.observationEn}};
  return validQuestion(q)&&hasEnglishQuestion(q)&&(q.gradeBand!=='elementary'||hasCompleteReadings(q))?[q]:[];
 });
}
