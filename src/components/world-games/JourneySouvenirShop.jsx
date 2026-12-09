import {useEffect,useRef,useState} from 'react';
import JourneyMascot,{mascotFor} from './JourneyMascot.jsx';

const tiers=[{name:'CLASSIC',ja:'定番のお土産',mark:'✦'},{name:'SPECIAL',ja:'特別な記念品',mark:'✦✦'},{name:'PREMIUM',ja:'プレミアム記念品',mark:'✦✦✦'}];
export default function JourneySouvenirShop({country,countryName,flagUrl,team,items,canControl,onClose,onBuy}){
 const owned=item=>(team.souvenirs||[]).some(x=>x.id===item.id&&x.country===country);
 const ownedCount=items.filter(owned).length;
 const previous=useRef(new Set(items.filter(owned).map(x=>x.id)));
 const [celebrate,setCelebrate]=useState(null),[pending,setPending]=useState(null);
 const closeRef=useRef(null);
 useEffect(()=>{closeRef.current?.focus();},[]);
 useEffect(()=>{const got=items.find(i=>owned(i)&&!previous.current.has(i.id));previous.current=new Set(items.filter(owned).map(i=>i.id));if(got){setCelebrate(got.id);setPending(null);const t=setTimeout(()=>setCelebrate(null),1500);return()=>clearTimeout(t);}},[team.souvenirs,country]);
 useEffect(()=>{if(!pending)return;const t=setTimeout(()=>setPending(null),5000);return()=>clearTimeout(t);},[pending]);
 const collection=(team.souvenirs||[]).length;
 return <div className="wj-shop-overlay wj-premium-overlay" role="dialog" aria-modal="true" aria-label={countryName+'のお土産ショップ'}><section className="wj-shop-modal wj-premium-shop">
 <header className="wj-premium-header"><div className="wj-shop-brand"><span aria-hidden="true">✦</span><div><small>TIMEPALETTE · WORLD SOUVENIR MARKET</small><h2><img src={flagUrl} alt=""/> {countryName}のお土産ショップ</h2><p>旅の思い出を、宝物に。</p></div></div><button ref={closeRef} type="button" aria-label="ショップを閉じる" onClick={onClose}>×</button></header>
 <div className="wj-premium-dashboard"><div className="wj-premium-wallet"><JourneyMascot id={mascotFor(team.mascot,team.id).id}/><div><small>{team.name} のウォレット</small><strong><i aria-hidden="true">T</i> {team.money.toLocaleString()} <span>TPM</span></strong></div></div><div className="wj-premium-collection"><small>この国のコレクション</small><b>{ownedCount} / {items.length} GET</b><div className="wj-collection-track" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={ownedCount} aria-label="この国の収集状況">{items.map(item=><i key={item.id} className={owned(item)?'collected':''}/>)}</div><span>全世界のお土産：{collection}個</span></div></div>
 <div className="wj-premium-section-head"><strong>✦ LOCAL TREASURES</strong><span>{countryName}ならではの3つの記念品</span></div>
 <div className="wj-shop-grid wj-premium-grid">{items.map((item,i)=>{const tier=tiers[i]||tiers[0],has=owned(item),poor=team.money<item.cost,won=celebrate===item.id;return <article key={item.id} className={'wj-premium-item tier-'+i+(has?' is-owned':'')+(won?' just-bought':'')}><div className="wj-tier"><span>{tier.name}</span><span>{tier.mark}</span></div><div className="wj-item-art wj-premium-art" aria-hidden="true"><div className="wj-art-rays"/><div className="wj-art-halo"/><div className="wj-art-pedestal"/><span className="wj-art-product">{item.icon}</span><span className="wj-art-star star-a">✧</span><span className="wj-art-star star-b">✦</span><span className="wj-art-star star-c">✧</span>{has&&<span className="wj-owned-stamp">✓ GET!</span>}</div><small className="wj-tier-label">{tier.ja}</small><h3>{item.label}</h3><p>{item.description}</p><div className="wj-premium-price"><span className="wj-price-coin">T</span><b>{item.cost.toLocaleString()}</b><small>TPM</small></div><button type="button" disabled={!canControl||has||poor||pending!==null} onClick={()=>{setPending(item.id);onBuy(item);}}>{has?'✓ 獲得済み':poor?'TPMが足りません':pending===item.id?'購入処理中…':'購入する ✦'}</button></article>;})}</div>
 <footer className="wj-premium-footer"><div><b>🎒 コレクションを増やそう！</b><small>お土産はゲーム終了時に資産として精算されます。実際のお金は使いません。</small></div><button type="button" className="wg-primary wj-shop-close" onClick={onClose}>冒険に戻る →</button></footer><div className="wj-shop-announcement" role="status" aria-live="polite">{celebrate?'🎉 '+items.find(i=>i.id===celebrate)?.label+'をゲット！':''}</div>
 </section></div>;
}
