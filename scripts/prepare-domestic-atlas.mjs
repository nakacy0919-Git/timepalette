// Generate three compact, same-origin map packs. Country shapes are bundled Natural Earth 1:10m.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {feature} from 'topojson-client';
import {geoBounds,geoArea} from 'd3-geo';
import {DOMESTIC_ATLAS} from '../src/utils/domesticAtlas.js';
const require=createRequire(import.meta.url),atlas=JSON.parse(await readFile(require.resolve('world-atlas/countries-10m.json'),'utf8'));
const countries=feature(atlas,atlas.objects.countries).features;
const root='public/journey-domestic-atlas';await mkdir(root,{recursive:true});
const source='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/';
const readRemote=async file=>{try{const r=await fetch(source+file,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(String(r.status));const d=await r.json();if(d.type!=='FeatureCollection'||!Array.isArray(d.features))throw Error('invalid feature collection');return d.features;}catch(e){console.warn('Domestic atlas physical detail unavailable for '+file+': '+e.message+'; using bundled 1:50m physical data.');return null;}};
const [rivers,lakes]=await Promise.all([readRemote('ne_10m_rivers_lake_centerlines.geojson'),readRemote('ne_10m_lakes.geojson')]);
const orient=f=>{if(['Polygon','MultiPolygon'].includes(f.geometry.type)&&geoArea(f)>2*Math.PI){const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const p of polys)for(const r of p)r.reverse();}return f;};
const prepared={rivers:rivers?.filter(f=>f.geometry).map(f=>({f,b:geoBounds(f)})),lakes:lakes?.filter(f=>f.geometry).map(f=>{orient(f);return {f,b:geoBounds(f)};})};
const overlaps=(b,[w,s,e,n])=>b[1][1]>=s-1&&b[0][1]<=n+1&&(b[0][0]<=b[1][0]?b[1][0]>=w-1&&b[0][0]<=e+1:true);
for(const [iso,config] of Object.entries(DOMESTIC_ATLAS)){const country=countries.find(f=>String(f.id).padStart(3,'0')===config.numeric);if(!country)throw Error('Missing 1:10m outline '+iso);const water={};for(const key of ['rivers','lakes']){water[key]=prepared[key]?prepared[key].filter(({f,b})=>overlaps(b,config.bounds)&&Number(f.properties?.scalerank??0)<=8).map(({f})=>({type:'Feature',geometry:f.geometry,properties:{name:f.properties?.name_ja||f.properties?.name||'',rank:Number(f.properties?.scalerank??0)}})):null;if(water[key]?.length===0)water[key]=null;}
const data={country,water,outlineScale:'1:10m',waterScale:water.rivers&&water.lakes?'1:10m':'mixed'};await writeFile(root+'/'+iso+'.json',JSON.stringify(data));console.log('Domestic atlas '+iso+': 1:10m outline; rivers='+ (water.rivers?.length??'50m fallback')+', lakes='+(water.lakes?.length??'50m fallback'));}
