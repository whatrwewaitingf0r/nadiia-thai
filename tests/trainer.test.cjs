const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function load(){
 const html=fs.readFileSync('index.html','utf8');
 const elements=new Map();
 const el=id=>{if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',hidden:false,value:'',style:{},dataset:{},addEventListener(){},focus(){},setAttribute(){},append(){},replaceChildren(){}});return elements.get(id)};
 const context={window:{},document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),addEventListener(){}},console};
 vm.createContext(context);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1]+'\n globalThis.api={sets,lessons,normalize,accepted,start,switchView,showQuiz,check,getState:()=>({setIndex,itemIndex,phase,view})};',context);
 return {api:context.api,el,html};
}
test('all seven sets contain exactly the supplied card counts',()=>{const {api}=load();assert.deepEqual(Array.from(api.sets,s=>s.cards.length),[4,17,10,13,11,19,13]);});
test('opens with the first shown card, never an empty quiz',()=>{const {api,el}=load();assert.equal(api.getState().phase,'show');assert.equal(api.getState().view,'lessons');assert.equal(el('thai').textContent,'สวัสดีค่ะ/ครับ');assert.equal(el('roman').textContent,'sà-wàt-dii khà/kháp');assert.equal(el('quiz').hidden,true);});
test('case and hyphens ignored, tones preserved; either polite ending accepted',()=>{const {api}=load();assert.equal(api.normalize(' KHÂAO-PHÀT '),api.normalize('khâao phàt'));assert.notEqual(api.normalize('khaao'),api.normalize('khâao'));assert.ok(api.accepted(api.sets[0].cards[0],'phîi khá'));assert.ok(api.accepted(api.sets[0].cards[0],'PHÎI-KHÁP'));assert.ok(api.accepted(api.sets[0].cards[3],'ao'));});
test('must view same item before quiz; mistake returns to that card',()=>{const {api,el}=load();api.switchView('topics');api.showQuiz();assert.equal(api.getState().phase,'quiz');assert.equal(el('meaningPrompt').textContent,'позвать старшего официанта');el('answer').value='wrong';api.check({preventDefault(){}});assert.equal(api.getState().phase,'show');assert.equal(api.getState().itemIndex,0);assert.equal(el('quiz').hidden,true);api.showQuiz();el('answer').value='phîi khá';api.check({preventDefault(){}});assert.equal(api.getState().itemIndex,1);assert.equal(api.getState().phase,'show');});
test('every item can complete; set switch resets to a shown card',()=>{const {api,el}=load();api.switchView('topics');for(let s=0;s<api.sets.length;s++){api.start(s);for(const card of api.sets[s].cards){assert.equal(api.getState().phase,'show');api.showQuiz();el('answer').value=card.answer||card.roman;api.check({preventDefault(){}});}assert.equal(api.getState().phase,'done');}api.start(2);assert.equal(api.getState().itemIndex,0);assert.equal(api.getState().phase,'show');});
test('no runtime network dependencies',()=>{const {html}=load();assert.doesNotMatch(html, /@import|fetch\s*\(|XMLHttpRequest|srcset\s*=|<script[^>]+src=/i);});

// These literal inventories were checked against the four physical worksheets.
// A topic merge, omitted dish or imported word must fail this regression.
const worksheetRomans=[
 ['sà-wàt-dii khà/kháp','wàt-dii khà/kháp','sà-baai-dii mái khá/kháp','sà-baai-dii khà/kháp','bpen ngai bâang','gin khâao yang khá/kháp','gin láew khà/kháp','yang mâi gin khà/kháp','gâw okay khà/kháp','mâi dii khà/kháp','mâi sà-baai khà/kháp','mâi sà-baai nít-nòi khà/kháp','khàwp-khun khà/kháp','láew khun là khá/kháp','khǎw-thôht khà/kháp','khǎw-thôht ná khà/kháp','yin-dii khà/kháp','mâi bpen rai khà/kháp','jer gan khà/kháp','chán','khun','pûak-rao','pûak-kháo','khǎo','ther','man','pûak-man','phîi','nóng','bpâa','lung','náa'],
 ['Phîi khá/kháp','Nóng khá/kháp','Khun khá/kháp','Ao … khà/kháp',
  'khâao-phàt','sôm-dtam Thai','phàt gà-phrao','phàt sii-éw','khâao-nǐao mǔu bpîng','khà-náa mǔu gròp','khâao khǎa mǔu','khâao man gài',
  'gài','bpuu','mǔu','bpèt','néuah','gǎe','bplaa','pháe','gûng','hǎwi',
  'thâwt','dtôm','bpîng','nêung','yâang','phàt','hǔng','lûank','òp','ùn-rón','dtǔn',
  'náam-bplàao','chaa','náam Coke','gaa-faae','má-mûang bpàn','náam má-phráao','Matcha laa-tê','À-may-ri-gaa-nô',
  'rón','yen','mâi wǎan','wǎan nít-nòi','wǎan mâak','nom oát','nom tùa-lêuang'],
 ['jóhk','gûng phàt sà-dtor','náam-phrík','dtôm khàa gài','râat-nâa tá-lay','râat-nâa mìi gròp','gûng châae náam-bplaa','mǔu má-naao','mǔu thâwt grà-thiam phrík-Thai','khâao-soi',
  'khà-nǒm khrók','glûay bùat-chii','khà-nǒm-chán','khà-nǒm-thûay','khà-nǒm-dtaan','khâao-nǐao sǎng-khǎ-yǎa khài','bpiak-bpuun','lawt chông','khâao-dtôm-mát','bua-loy','khâao-nǐao bpiak lam-yai'],
 ['gaeng khǐao-wǎan','gaeng mát-sà-màn','gaeng sôm','dtôm-yam gûng','dtôm jèut','bpòh-bpía','gài sà-dtéh','bpuu phàt phǒng-gà-rìi','phàt phàk ruam',
  'phàt phàk bûng','lâap mǔu','yam néuah','yam wún-sên','yam bplaa-dùk fuu','gǔai-dtǐao','khâao mǔu daeng','khâao nâa bpèt','khà-nǒm-jiin']
];
for(let sheet=0;sheet<worksheetRomans.length;sheet++)test(`lesson ${sheet+1} contains only its physical worksheet inventory`,()=>{
 const {api}=load();
 assert.deepEqual(Array.from(api.lessons[sheet]?.cards||[],c=>c.roman),worksheetRomans[sheet]);
});
test('four worksheet lessons have truthful button counts and no cross-sheet duplicates',()=>{
 const {api,el}=load();
 assert.deepEqual(Array.from(api.lessons,l=>l.name),['Приветствия','Как заказать','Еда, лист 1','Еда, лист 2']);
 assert.deepEqual(Array.from(api.lessons,l=>l.cards.length),[32,48,21,18]);
 for(let i=0;i<api.lessons.length;i++)assert.ok(el('lessonList').innerHTML.includes(`${i+1}. ${api.lessons[i].name} · ${[32,48,21,18][i]} карточек`));
 const all=api.lessons.flatMap(l=>l.cards);
 assert.equal(new Set(all.map(c=>c.thai)).size,119);
});
test('greetings Thai phrase does not add words absent from the sheet',()=>{
 const {api}=load();
 assert.equal(api.lessons[0].cards.find(c=>c.roman==='gin khâao yang khá/kháp').thai,'กินข้าวยังคะ/ครับ');
});
test('lessons all use teach-then-quiz including wrong answers and completion',()=>{
 const {api,el}=load();
 for(let i=0;i<api.lessons.length;i++){
  api.start(i);assert.equal(el('setName').textContent,api.lessons[i].name);
  api.showQuiz();el('answer').value='wrong';api.check({preventDefault(){}});
  assert.equal(api.getState().itemIndex,0);assert.equal(api.getState().phase,'show');
  for(const card of api.lessons[i].cards){
   assert.equal(el('roman').textContent,card.roman);assert.equal(el('quiz').hidden,true);
   api.showQuiz();el('answer').value=card.answer||card.roman;api.check({preventDefault(){}});
  }
  assert.equal(api.getState().phase,'done');
 }
 api.switchView('topics');assert.equal(el('topicMenu').hidden,false);assert.equal(el('lessonMenu').hidden,true);
 api.switchView('lessons');assert.equal(api.getState().itemIndex,0);assert.equal(el('topicMenu').hidden,true);
});
test('lesson navigation, greeting video, tone legend and refresh version are present',()=>{
 const {api,el,html}=load();
 assert.match(html,/Уроки Нарис/);assert.match(html,/По темам/);
 assert.match(html,/https:\/\/youtu.be\/hkJBO1de7IY/);assert.match(html,/видео урока Нарис/);
 assert.equal(el('lessonVideo').hidden,false);api.start(1);assert.equal(el('lessonVideo').hidden,true);
 assert.match(html,/Пять тонов/);assert.match(html,/<title>[^<]*v=7/);
});
