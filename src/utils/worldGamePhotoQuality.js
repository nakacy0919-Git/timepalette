import {isWorldGameQuestion} from './worldGameEngine.js';
import {quizPhotoForPhase} from './worldOriginalQuizPhotos.js';
// Conservative initial screening, not a claim of factual editorial approval.
// Archive excluded material for rewriting; do not silently re-enable draft questions.
// Exclude inquiry/method and preference questions even if they have a picture.
const ambiguous=/最も|もっとも|適切|ふさわし|望まし|すべき|したらよい|するとよい|どうすれば|学ぶ手がかり|学ぶため|学習に|研究する|調べる|確かめ|分かること|何が分かる|読み取れること|理解したい|考えられる|紹介する(?:とき|際)|紹介の仕方|どんな学習|正しい説明|どの説明|一般化|追加すべき|どのように説明|どんな説明|何を伝え|何を学ぶ|どのようなこと|どんなこと/;
export function photoQuestionScreenReason(q){
 if(!isWorldGameQuestion(q))return 'invalid-or-diary';
 if(!q.photoQuestion||q.requiresReading||q.dataVisual)return 'not-photo-question';
 if((q.domain==='thinkConnect'&&q.objectivePhotoReasoning!==true)||ambiguous.test(q.prompt))return 'inquiry-or-ambiguous';
 // Only pinned, licensed, locally served photo assets in the first release.
 const image=quizPhotoForPhase(q,false);
 if(!q.localPhotoPin||!image?.localAsset||image.stage!=='question'||image.url!==q.localPhotoPin.deliveryUrl||image.sourceUrl!==q.sourceUrl||!image.author||!image.license||!q.localPhotoPin.sha256)return 'external-or-unpinned';
 return null;
}
export const isQualityPhotoQuestion=q=>photoQuestionScreenReason(q)===null;
