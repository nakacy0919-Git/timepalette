import {useId,memo} from 'react';
import {geoOrthographic,geoPath,geoGraticule10,geoDistance} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';

// Reuse the game's bundled geography. Geometry is computed once, never per animation frame.
let geometry;
function globeGeometry(){
 if(geometry)return geometry;
 const center=[70,18],projection=geoOrthographic().rotate([-center[0],-center[1]]).scale(234).translate([300,300]).precision(.6).clipAngle(90);
 const path=geoPath(projection);
 const cities=[[139.69,35.68],[77.21,28.61],[85.32,27.72],[103.85,1.29],[55.27,25.2],[31.24,30.04],[36.82,-1.29],[28.98,41.01],[2.35,48.86],[151.21,-33.87],[126.98,37.56],[100.5,13.75],[18.42,-33.92],[90.41,23.81]];
 const visible=cities.filter(c=>geoDistance(center,c)<Math.PI/2-.035);
 const routes=[[visible[0],visible[1]],[visible[1],visible[4]],[visible[4],visible[8]],[visible[6],visible[3]],[visible[2],visible[10]]].filter(r=>r.every(Boolean));
 geometry={land:path(feature(atlas,atlas.objects.land||atlas.objects.countries)),grid:path(geoGraticule10()),routes:routes.map(coordinates=>path({type:'LineString',coordinates})).filter(Boolean),points:visible.map(c=>projection(c))};
 return geometry;
}
function CinematicGlobe({className}){
 const uid='tp-globe-'+useId().replace(/[^a-zA-Z0-9_-]/g,''),g=globeGeometry(),url=s=>'url(#'+uid+s+')';
 return <svg className={className} viewBox="0 0 600 600" aria-hidden="true" focusable="false">
  <defs>
   <radialGradient id={uid+'ocean'} cx=".30" cy=".22" r=".82"><stop stopColor="#289fd0"/><stop offset=".42" stopColor="#0d477b"/><stop offset=".8" stopColor="#071f45"/><stop offset="1" stopColor="#020b22"/></radialGradient>
   <linearGradient id={uid+'land'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e6d39c"/><stop offset=".35" stopColor="#61a4a1"/><stop offset=".72" stopColor="#1b646b"/><stop offset="1" stopColor="#12364b"/></linearGradient>
   <radialGradient id={uid+'shade'} cx=".31" cy=".24" r=".85"><stop offset=".18" stopColor="#00112a" stopOpacity="0"/><stop offset=".62" stopColor="#03172e" stopOpacity=".13"/><stop offset="1" stopColor="#000513" stopOpacity=".85"/></radialGradient>
   <radialGradient id={uid+'halo'}><stop offset=".69" stopColor="#19bfff" stopOpacity="0"/><stop offset=".8" stopColor="#67d9ff" stopOpacity=".38"/><stop offset=".87" stopColor="#27a8ef" stopOpacity=".13"/><stop offset="1" stopColor="#27a8ef" stopOpacity="0"/></radialGradient>
   <linearGradient id={uid+'rim'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff2c4"/><stop offset=".28" stopColor="#a5f4ff"/><stop offset=".7" stopColor="#226799"/><stop offset="1" stopColor="#10304a"/></linearGradient>
   <clipPath id={uid+'clip'}><circle cx="300" cy="300" r="234"/></clipPath>
  </defs>
  <circle cx="300" cy="300" r="292" fill={url('halo')}/>
  <circle cx="300" cy="300" r="234" fill={url('ocean')}/>
  <g clipPath={url('clip')}>
   <path d={g.land} fill={url('land')} stroke="#b9e6c9" strokeOpacity=".55" strokeWidth=".65"/>
   <path d={g.grid} fill="none" stroke="#b5eaff" strokeOpacity=".14" strokeWidth=".6"/>
   <circle cx="300" cy="300" r="234" fill={url('shade')}/>
   <g fill="none" stroke="#ffda8a" strokeOpacity=".85" strokeWidth="1.3">{g.routes.map((d,i)=><path key={i} d={d} pathLength="100" strokeDasharray="2 3"/>)}</g>
   <g fill="#fff4ca">{g.points.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5" fill="#ffc65c" opacity=".25"/><circle cx={x} cy={y} r="1.9"/></g>)}</g>
  </g>
  <circle cx="300" cy="300" r="234.5" fill="none" stroke={url('rim')} strokeWidth="2.4"/>
  <path d="M74 237A234 234 0 0 1 335 68" fill="none" stroke="#fff1c8" strokeWidth="3" strokeLinecap="round" opacity=".82"/>
  <ellipse cx="300" cy="300" rx="286" ry="112" transform="rotate(-28 300 300)" fill="none" stroke="#e4bf73" strokeOpacity=".52" strokeWidth="1.4"/>
  <ellipse cx="300" cy="300" rx="283" ry="116" transform="rotate(22 300 300)" fill="none" stroke="#a0e8ff" strokeOpacity=".36" strokeWidth="1"/>
 </svg>;
}
export default memo(CinematicGlobe);
