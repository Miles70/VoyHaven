import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {supportedLanguages as languagesForBuild} from '../shared/languages.js';
import {eligibleHotel} from '../seo/model.js';
import {destinations} from '../seo/destinations.js';
import {candidates,catalog,selectionMode} from './hotel-progress.mjs';
import {verifiedResortLocation} from './hotel-rotation.mjs';
import {amenities,summary} from './hotel-copy.mjs';

const read = async file => JSON.parse(await readFile(file,'utf8'));
const save = (file,obj,flag='wx') => writeFile(file,JSON.stringify(obj,null,2)+'\n',{flag});
const receiptDir='seo/inventory/daily';
const date=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const tag='AUTO-'+date;
const decisions=await read('seo/inventory/decisions.json');
const results=[];
const input=await read('daily-input.json');
if (!input.length) process.exit(0);
assert.deepEqual(input.map(h=>h.id),candidates.slice(0,20).map(c=>c.id));
const known = new Set();
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const fingerprint = (h,slug)=>slug+'|'+normalize(h.name.split(' - ')[0]);
for(const h of catalog.values()) {
  known.add(fingerprint(h,h.destination));
  known.add(h.image);
}
if(input.length && (await import('node:fs')).existsSync(receiptDir+'/'+date+'.json')) throw Error('Day already processed');
const profiles=[];
for(const [index,raw] of input.entries()) {
  const {id,name,address,city,country,image,stars,latitude,longitude,description,fetchedAt}=raw;
  const c = candidates[index];
  const area = destinations.find(d=>d.slug===c.slug);
  const hold = reason => {
    decisions[id]={state:'bekle',reason:tag+' · '+reason};
    results.push({id,area:c.slug,reason});
  };
  if(raw.missing || raw.deleted || (raw.primary && raw.primary!==id)) {hold('Silinmiş veya başka kimliğe bağlı');continue;}
  if(!area || (c.coastalResort && !verifiedResortLocation(c,raw)) || !city || country?.toUpperCase()!==area.country || normalize(city)!==normalize(c.city)
      || normalize(name)!==normalize(c.name) || !address?.trim() || !description || description.length<100
      || /[<>\r\n]/.test(name+address+city) || /https?:|www\./i.test(name+address+city)) {
    hold('Kaynak bilgisi, ad veya konum incelemesi');continue;
  }
  if (!raw.photoVerified || !image?.startsWith('https://static.cupid.travel/hotels/')) {hold('Fotoğraf kontrolü');continue;}
  if (known.has(fingerprint(raw,c.slug)) || known.has(image)) {hold('Olası mükerrer kayıt');continue;}
  const facts=amenities(description.replaceAll(name,''));
  if (facts.length<3) {hold('Yeterli doğrulanabilir özellik yok');continue;}
  const descriptions = Object.fromEntries(languagesForBuild.map(lang=>{
    const location=(area.slug==='maldives' || (area.slug==='antalya' && c.coastalResort)) ? city+', '+area.names[lang] : area.names[lang];
    return [lang,summary(lang,name,location,facts,description.replaceAll(name,''))];
  }));
  const source={...(c.slug==='antalya' && c.coastalResort ? {coastalLocality:city} : {}),provider:'Nuitee/LiteAPI',environment:'production',fetchedAt,description,
    descriptionHash:createHash('sha256').update(description).digest('hex'),reviewBatch:tag};
  const profile={id,name,address,city,country,image,stars,latitude,longitude,destination:c.slug,
    descriptions,source,reviewedAt:date,published:true};
  if (!eligibleHotel(profile) || new Set(Object.values(descriptions)).size!==languagesForBuild.length) {
    hold('Dil veya katalog kontrolü');continue;
  }
  known.add(fingerprint(raw,c.slug)); known.add(image);
  profiles.push(profile);
}
for(const h of profiles) {
  const count=[...catalog.values(),...profiles].filter(x=>x.destination===h.destination && eligibleHotel(x)).length;
  if(count<3) {
    decisions[h.id]={state:'bekle',reason:tag+' · Destinasyon için en az üç profil gerekli'};
    results.push({id:h.id,area:h.destination,reason:'Destinasyon eşiği'});
    continue;
  }
  await save('seo/hotels/'+h.id+'.json',h);
  results.push({id:h.id,area:h.destination,profile:true});
}
if(input.length){
  await mkdir(receiptDir,{recursive:true});
  await save(receiptDir+'/'+date+'.json',{date,tag,selectionMode,results});
  await save('seo/inventory/decisions.json',decisions,'w');
  const accepted=results.filter(r=>r.profile).length;
  const report=[tag+' · '+(selectionMode==='priority'?'Türkiye/Tayland önceliği':'Dünya rotasyonu')+' · '+accepted+'/'+results.length+' profil · '+accepted*languagesForBuild.length+' dil sayfası',
    ...results.map(r=>'- '+r.id+' · '+r.area+' · '+(r.reason||'Uygun'))].join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,report+'\n');
}
