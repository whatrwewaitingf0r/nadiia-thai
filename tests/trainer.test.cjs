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

test('three ordered lessons reuse every existing card once without new content',()=>{
 const {api}=load();
 assert.deepEqual(Array.from(api.lessons,l=>l.name),['Приветствия','Как заказать','Еда, лист 1']);
 assert.deepEqual(Array.from(api.lessons,l=>l.cards.length),[32,46,9]);
 const expected=[
 [...api.sets[5].cards,...api.sets[6].cards],
 [...api.sets[0].cards,...api.sets[2].cards,...api.sets[4].cards,...api.sets[3].cards,...api.sets[1].cards.slice(0,8)],
 api.sets[1].cards.slice(8)
 ];
 for(let i=0;i<3;i++) assert.deepEqual(Array.from(api.lessons[i].cards),Array.from(expected[i]));
 const all=api.lessons.flatMap(l=>l.cards);
 assert.equal(new Set(all).size,87);
 assert.equal(new Set(all.map(c=>c.thai)).size,87);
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
 assert.match(html,/Пять тонов/);assert.match(html,/<title>[^<]*v=4/);
});
