import {gamePhotoCreditLink} from '../../utils/gamePhotoCredit.js';
export default function PhotoCredit({photo,english=false}){
 if(!photo?.author&&!photo?.license)return null;
 const license=gamePhotoCreditLink(photo.licenseUrl,'license'),original=gamePhotoCreditLink(photo.sourceUrl,'photo');
 return <span className="wg-photo-credit">{photo.author}{photo.license&&<> · {license?<a href={license} target="_blank" rel="noopener noreferrer">{photo.license}</a>:photo.license}</>}{original&&<> · <a href={original} target="_blank" rel="noopener noreferrer">{english?'Original photo':'原画像'}</a></>}{photo.changes&&<> · {english?photo.changes:'表示用縮小'}</>}</span>;
}
