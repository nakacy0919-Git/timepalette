import {
  Component,
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
} from 'react';

import Timer
  from './components/Timer';

import MapClock
  from './components/MapClock';

import Stopwatch
  from './components/Stopwatch';

import MeetingPlanner
  from './components/MeetingPlanner';

import LanguagePractice
  from './components/LanguagePractice';

import OpeningSplash
  from './components/opening/OpeningSplash';

import BgmProvider from './components/audio/BgmProvider.jsx';
import {baseMusicForPage} from './components/audio/bgmScenes.js';

import MainHeader
  from './components/navigation/MainHeader';

import WorldAdventureHome
  from './components/world-learning/WorldAdventureHome';

import ExploreWorld
  from './components/world-learning/ExploreWorld';

import langData
  from './data/languages_a.json';

import {
  markOpeningSeen,
  shouldShowOpening,
} from './utils/openingStorage';

import {
  playUiSound,
} from './utils/uiSound';

const WorldExplorer3D = lazy(() => import('./components/world-learning/WorldExplorer3D.jsx'));
const ThemeSongPage = lazy(() => import('./components/theme-song/ThemeSongPage.jsx'));
const GuidedAdventure = lazy(() => import('./components/world-learning/GuidedAdventure.jsx'));
const WorldGameHub = lazy(() => import('./components/world-games/WorldGameHub.jsx'));

// Keep a failed lazy import or game render isolated from the application shell.
class WorldGameErrorBoundary extends Component {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch(error, info) {
    console.error('[TimePalette] World Games failed to render', error, info.componentStack);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section role="alert" style={{minHeight:'70vh',display:'grid',placeContent:'center',gap:16,padding:24,textAlign:'center',background:'#f0f7ff',color:'#163452'}}>
        <h2 style={{fontSize:24,fontWeight:700}}>ゲーム画面を読み込めませんでした</h2>
        <p>通信環境を確認して、再読み込みしてください。</p>
        <button type="button" onClick={()=>window.location.reload()} style={{background:'#165b9d',color:'#fff',padding:12,borderRadius:12}}>ページを再読み込み</button>
        <button type="button" onClick={this.props.onBackHome} style={{background:'#fff',border:'1px solid #165b9d',padding:12,borderRadius:12}}>ホームに戻る</button>
      </section>
    );
  }
}

function WorldGameLoading({onBackHome}) {
  return <section role="status" aria-live="polite" style={{minHeight:'70vh',display:'grid',placeContent:'center',gap:16,padding:24,textAlign:'center',background:'#f0f7ff',color:'#163452'}}><h2 style={{fontSize:24,fontWeight:700}}>World Gamesを読み込み中…</h2><p>ゲームの教材と設定を準備しています。</p><button type="button" onClick={onBackHome} style={{background:'#fff',border:'1px solid #165b9d',padding:12,borderRadius:12}}>ホームに戻る</button></section>;
}

// Keep the learning implementation intact until the public launch is approved.
const ADVENTURE_PUBLIC = false;

function AdventureComingSoon({onClose,onPreview}) {
  const [showPin,setShowPin]=useState(false);
  const [pin,setPin]=useState('');
  const [error,setError]=useState('');
  const unlock=e=>{e.preventDefault();if(pin==='9999'){onPreview();}else{setError('コードが正しくありません。');setPin('');}};
  const ref=useRef(null);
  useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close();};},[]);
  return <dialog ref={ref} aria-labelledby="tp-adventure-soon-title" aria-describedby="tp-adventure-soon-description" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}} className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[460px] rounded-3xl border border-[#d8bd83]/70 bg-[#112d46] p-0 text-white shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm">
    <div className="px-7 py-9 text-center sm:px-10" onClick={e=>e.stopPropagation()}>
      <div aria-hidden="true" className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border border-[#e2c88d] text-[#f3dba7]"><svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="24" cy="24" r="20"/><path d="M24 7v4m0 26v4M7 24h4m26 0h4M32 16l-5 11-11 5 5-11z"/><circle cx="24" cy="24" r="2" fill="currentColor"/></svg></div>
      <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#efd69e]">COMING SOON</p>
      <h2 id="tp-adventure-soon-title" className="text-3xl font-bold tracking-tight">World Adventure</h2>
      <p className="mt-4 text-xl font-bold text-[#f1d9a4]">近日公開</p>
      <p id="tp-adventure-soon-description" className="mt-3 text-sm leading-relaxed text-slate-200">現在開発中です。<br/>世界を冒険しながら、もっと深く学べる新しい学習体験を準備しています。</p>
      {showPin?<form onSubmit={unlock} className="mt-5 flex flex-col gap-2"><label htmlFor="tp-adventure-pin" className="text-xs text-slate-200">開発確認コード</label><input id="tp-adventure-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={pin} onChange={e=>{setPin(e.target.value.replace(/[^0-9]/g,''));setError('');}} className="rounded-lg border border-white/30 bg-white px-3 py-2 text-center text-slate-900"/><button type="submit" disabled={pin.length!==4} className="min-h-11 rounded-lg bg-white/15 px-3 font-bold disabled:opacity-40">開発画面を開く</button><small role="status" className="text-amber-200">{error}</small></form>:<button type="button" onClick={()=>setShowPin(true)} className="mt-5 text-xs text-slate-300 underline underline-offset-4">開発確認用</button>}
      <button type="button" autoFocus onClick={onClose} className="mt-7 min-h-12 w-full rounded-xl bg-[#e8d09a] px-5 py-3 text-sm font-bold text-[#112d46] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">閉じる</button>
    </div>
  </dialog>;
}

const Placeholder = ({
  title,
}) => (
  <div className="flex min-h-[65vh] w-full flex-col items-center justify-center bg-white">

    <div className="mb-5 text-sm font-bold tracking-[0.18em] text-slate-300">
      COMING SOON
    </div>

    <h2 className="text-3xl font-semibold tracking-tight text-slate-800">
      {title}
    </h2>

    <p className="mt-3 text-sm text-slate-500">
      現在開発中です。
    </p>

  </div>
);

function hasMeetingLink() {
  return (
    typeof window !==
      'undefined' &&
    window.location.hash.includes(
      'meeting='
    )
  );
}

export default function App() {
  const [showAdventureNotice,setShowAdventureNotice]=useState(false);
  const [initialGameMode,setInitialGameMode]=useState(null);
  const [hasLeftHome,setHasLeftHome]=useState(false);
  const [initialShowJourney,setInitialShowJourney]=useState(false);

  const [
    showOpening,
    setShowOpening,
  ] = useState(() => {
    if (
      hasMeetingLink()
    ) {
      return false;
    }

    return shouldShowOpening();
  });

  const [
    activeTab,
    setActiveTab,
  ] = useState(() => {
    if (
      hasMeetingLink()
    ) {
      return 'timeDiff';
    }

    return 'home';
  });

  const closeOpening =
    () => {
      markOpeningSeen();

      setShowOpening(
        false
      );
    };

  const navigateTo =
    (nextTab) => {
      if(nextTab==='explore'&&!ADVENTURE_PUBLIC){setShowAdventureNotice(true);return;}
      if(nextTab!=='home')setHasLeftHome(true);
      setActiveTab(
        nextTab
      );

      window.setTimeout(
        () => {
          window.scrollTo({
            top: 0,
            behavior:
              'smooth',
          });
        },
        30
      );
    };

  const goHome =
    () => {
      playUiSound(
        'back'
      );

      setActiveTab(
        'home'
      );

      window.setTimeout(
        () => {
          window.scrollTo({
            top: 0,
            behavior:
              'smooth',
          });
        },
        40
      );
    };

  const goExplore =
    () => {
      setInitialShowJourney(false);
      playUiSound(
        'open'
      );

      navigateTo(
        'explore'
      );
    };

  const goJourney = () => {playUiSound('tap');setInitialShowJourney(true);navigateTo('explore');};

  const openGame = mode => {setInitialGameMode(mode);playUiSound('tap');navigateTo('worldGames');};

  const openTool =
    (toolId) => {
      playUiSound(
        'tap'
      );

      if(toolId==='myQuizList'){setInitialGameMode('library');navigateTo('worldGames');return;}
      if(toolId==='worldGames')setInitialGameMode(null);
      navigateTo(
        toolId
      );
    };

  const renderContent =
    () => {
      switch (
        activeTab
      ) {
        case 'home':
          return (
            <WorldAdventureHome
              onOpenGame={openGame}
              onExploreWorld={
                goExplore
              }
              onOpenTool={
                openTool
              }
            />
          );

        case 'themeSong':
          return <Suspense fallback={<div role="status" className="p-8 text-center">主題歌を読み込み中…</div>}><ThemeSongPage onBackHome={goHome}/></Suspense>;

        case 'worldExplorer3D':
          return <Suspense fallback={<div role="status" className="p-8 text-center">World Explorer 3Dを読み込み中…</div>}><WorldExplorer3D onBackHome={goHome}/></Suspense>;

        case 'worldGames':
          return <WorldGameErrorBoundary key={initialGameMode||'default'} onBackHome={goHome}><Suspense fallback={<WorldGameLoading onBackHome={goHome}/>}><WorldGameHub key={initialGameMode||'default'} initialMode={initialGameMode} onBackHome={goHome}/></Suspense></WorldGameErrorBoundary>;

        case 'adventurePreview':
          return <Suspense fallback={<div role="status" className="p-8 text-center">学習画面を読み込み中…</div>}><GuidedAdventure onBackHome={goHome}/></Suspense>;
        case 'explore':
          return (
            <ExploreWorld onBackHome={goHome} initialShowJourney={initialShowJourney} onDismissJourney={()=>setInitialShowJourney(false)}/>
          );

        case 'timer':
          return (
            <Timer />
          );

        case 'stopwatch':
          return (
            <Stopwatch />
          );

        case 'mapClock':
          return (
            <MapClock
              isAmPm={
                false
              }
            />
          );

        case 'timeDiff':
          return (
            <MeetingPlanner />
          );

        case 'myClock':
          return (
            <Placeholder
              title="My Clock"
            />
          );

        case 'language':
          return (
            <LanguagePractice
              countryCode="au"
              languageKey="english"
              languageData={
                langData
              }
            />
          );

        default:
          return (
            <WorldAdventureHome
              onOpenGame={openGame}
              onExploreWorld={
                goExplore
              }
              onOpenTool={
                openTool
              }
            />
          );
      }
    };

  const isFullWidth =
    activeTab === 'themeSong' || activeTab === 'home' || activeTab === 'worldGames' || activeTab === 'worldExplorer3D' || activeTab === 'adventurePreview' ||
    activeTab ===
      'explore';

  const baseMusic = baseMusicForPage({showOpening,activeTab,initialGameMode,hasLeftHome});

  return (
    <BgmProvider baseScene={baseMusic} opening={showOpening}>

      {showOpening && (
        <OpeningSplash
          onComplete={
            closeOpening
          }
        />
      )}

      <div className="min-h-screen bg-slate-100 font-sans">

        {!isFullWidth&&<MainHeader
          activeTab={
            activeTab
          }
          onAdventure={
            goHome
          }
          onExplore={
            goExplore
          }
          onJourney={
            goJourney
          }
          onSelectTool={
            openTool
          }
        />}

        <main
          className={
            isFullWidth
              ? 'w-full'
              : 'mx-auto min-h-[calc(100vh-68px)] w-full max-w-[1400px] p-4 md:p-6'
          }
        >
          {renderContent()}
        </main>

        {showAdventureNotice&&<AdventureComingSoon onClose={()=>setShowAdventureNotice(false)} onPreview={()=>{setShowAdventureNotice(false);navigateTo('adventurePreview');}}/>}
      </div>
    </BgmProvider>
  );
}