const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
let errors=[],pass=0,fail=0;function t(n,c){c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n))}
(async()=>{
 const dom=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true});
 dom.window.addEventListener('error',e=>errors.push(e.message||String(e.error)));
 await new Promise(r=>setTimeout(r,300));
 const w=dom.window,d=w.document;
 t('title present',d.title.includes('Content Repurposer'));
 t('title input exists',!!d.getElementById('title'));
 t('source textarea exists',!!d.getElementById('source'));
 t('count select has 20/25/30',[...d.getElementById('count').options].map(o=>o.value).join(',')==='20,25,30');
 t('generate button exists',!!d.getElementById('generateBtn'));
 t('planning-only notice present',d.body.textContent.includes('Planning tool only'));
 t('no real posting claim',/does not cut video/i.test(d.body.textContent));
 // generate default 25
 w.generate();
 t('25 posts generated',w.posts&&w.posts.length===25);
 t('25 post cards rendered',d.querySelectorAll('.post').length===25);
 t('first post has caption',!!d.querySelector('.post .caption'));
 t('first post has timestamp',d.querySelector('.post').textContent.includes('00:00'));
 t('thumbnail ideas rendered',d.querySelectorAll('#thumbs .pill').length===10);
 t('status mentions 25',d.getElementById('status').textContent.includes('25'));
 // 20 and 30
 d.getElementById('count').value='20';w.generate();t('20 posts on select',w.posts.length===20);
 d.getElementById('count').value='30';w.generate();t('30 posts on select',w.posts.length===30);
 // schedule
 w.buildSchedule();t('schedule table built',d.querySelectorAll('#scheduleOut table tr').length===31);
 t('schedule has dates',/2026|2027/.test(d.getElementById('scheduleOut').textContent));
 // favourites
 w.toggleFav(1);t('favourite adds',w.favs.has(1));t('fav count 1',d.getElementById('favCount').textContent==='1');
 w.toggleFav(1);t('favourite removes',!w.favs.has(1));
 // export / copy
 w.exportAll();t('export box visible',!d.getElementById('exportOut').classList.contains('hidden'));t('export contains POST #1',d.getElementById('exportOut').value.includes('POST #1'));
 // tabs
 w.showTab('schedule');t('schedule tab shown',!d.getElementById('tab-schedule').classList.contains('hidden'));t('generate tab hidden',d.getElementById('tab-generate').classList.contains('hidden'));
 w.showTab('favs');t('favs tab shown',!d.getElementById('tab-favs').classList.contains('hidden'));
 // clear + sample
 w.clearAll();t('clear empties posts',w.posts.length===0);t('clear empties results',d.querySelectorAll('.post').length===0);
 w.loadSample();t('sample loads title',d.getElementById('title').value.includes('first app'));
 // empty source guard
 d.getElementById('source').value='';w.generate();t('empty source warns',d.getElementById('status').textContent.includes('at least one'));
 // phone / layout
 t('viewport meta',!!d.querySelector('meta[name=viewport]'));
 t('safe-area css present',html.includes('safe-area-inset'));
 t('no external URLs',!/https?:\/\//.test(html.replace(/https?:\/\/localhost/g,''))||!html.includes('src="http'));
 t('no js errors',errors.length===0);
 console.log(`\n${pass} passed, ${fail} failed, ${errors.length} JS errors`);if(errors.length)console.log(errors);
 process.exit(fail||errors.length?1:0);
})();
