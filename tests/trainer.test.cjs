const {test}=require('node:test');const assert=require('node:assert/strict');const load=require('./helpers.cjs');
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

test('Thai front; tap flips to roman and Russian; next/previous reset front',()=>{
 const {api,el}=load();assert.equal(el('thai').textContent,'สวัสดีค่ะ/ครับ');assert.equal(el('cardBack').hidden,true);
 el('flipCard').click();assert.equal(el('cardFront').hidden,true);assert.equal(el('roman').textContent,'sà-wàt-dii khà/kháp');assert.equal(el('meaning').textContent,'здравствуйте');
 el('flipCard').click();assert.equal(el('cardBack').hidden,true);el('nextCard').click();assert.equal(api.getState().itemIndex,1);assert.equal(el('cardBack').hidden,true);el('prevCard').click();assert.equal(api.getState().itemIndex,0);
});
test('all lessons and topics navigate with flip cards and wrap',()=>{const {api,el}=load();for(const view of ['lessons','topics']){api.switchView(view);const decks=view==='lessons'?api.lessons:api.sets;for(let i=0;i<decks.length;i++){api.start(i);for(const c of decks[i].cards){assert.equal(el('thai').textContent,c.thai);api.flipCard();assert.equal(el('roman').textContent,c.roman);api.moveCard(1);assert.equal(el('cardBack').hidden,true)}assert.equal(api.getState().itemIndex,0)}}});
test('no quiz, typing, speech APIs or runtime dependencies; version 8',()=>{const html=require('node:fs').readFileSync('index.html','utf8');assert.doesNotMatch(html,/<input|<form|Проверить|speechSynthesis|SpeechRecognition|SpeechSynthesisUtterance|MediaRecorder|getUserMedia|микрофон|озвуч|послушать/iu);assert.doesNotMatch(html,/@import|fetch\s*\(|XMLHttpRequest|<script[^>]+src=/i);assert.match(html,/<title>[^<]*v=8/);});
test('three sections remain; cards default; lesson switch resets pairs',()=>{const {api,el}=load();assert.equal(api.getState().mode,'cards');api.setMode('pairs');assert.equal(el('pairsPanel').hidden,false);api.start(1);assert.equal(api.getState().mode,'cards');assert.equal(el('pairsPanel').hidden,true);assert.equal(api.getState().itemIndex,0);assert.match(el('lessonList').innerHTML,/Приветствия/);});
test('all seven topic inventories remain intact',()=>{const {api}=load();assert.deepEqual(Array.from(api.sets,s=>s.cards.length),[4,17,10,13,11,19,13])});
