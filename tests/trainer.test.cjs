const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function load(){
 const html=fs.readFileSync('index.html','utf8');
 const elements=new Map();
 const el=id=>{if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',hidden:false,value:'',style:{},dataset:{},addEventListener(){},focus(){},setAttribute(){},append(){},replaceChildren(){}});return elements.get(id)};
 const context={document:{getElementById:el,querySelectorAll:()=>[],createElement:()=>({})},console};
 vm.createContext(context);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1]+'\n globalThis.api={sets,normalize,accepted,start,showQuiz,check,getState:()=>({setIndex,itemIndex,phase})};',context);
 return {api:context.api,el,html};
}
test('all seven sets contain exactly the supplied card counts',()=>{const {api}=load();assert.deepEqual(Array.from(api.sets,s=>s.cards.length),[4,17,10,13,11,19,13]);});
test('opens with the first shown card, never an empty quiz',()=>{const {api,el}=load();assert.equal(api.getState().phase,'show');assert.equal(el('thai').textContent,'พี่คะ/ครับ');assert.equal(el('roman').textContent,'Phîi khá/kháp');assert.equal(el('quiz').hidden,true);});
test('case and hyphens ignored, tones preserved; either polite ending accepted',()=>{const {api}=load();assert.equal(api.normalize(' KHÂAO-PHÀT '),api.normalize('khâao phàt'));assert.notEqual(api.normalize('khaao'),api.normalize('khâao'));assert.ok(api.accepted(api.sets[0].cards[0],'phîi khá'));assert.ok(api.accepted(api.sets[0].cards[0],'PHÎI-KHÁP'));assert.ok(api.accepted(api.sets[0].cards[3],'ao'));});
test('must view same item before quiz; mistake returns to that card',()=>{const {api,el}=load();api.showQuiz();assert.equal(api.getState().phase,'quiz');assert.equal(el('meaningPrompt').textContent,'позвать старшего официанта');el('answer').value='wrong';api.check({preventDefault(){}});assert.equal(api.getState().phase,'show');assert.equal(api.getState().itemIndex,0);assert.equal(el('quiz').hidden,true);api.showQuiz();el('answer').value='phîi khá';api.check({preventDefault(){}});assert.equal(api.getState().itemIndex,1);assert.equal(api.getState().phase,'show');});
test('every item can complete; set switch resets to a shown card',()=>{const {api,el}=load();for(let s=0;s<api.sets.length;s++){api.start(s);for(const card of api.sets[s].cards){assert.equal(api.getState().phase,'show');api.showQuiz();el('answer').value=card.answer||card.roman;api.check({preventDefault(){}});}assert.equal(api.getState().phase,'done');}api.start(2);assert.equal(api.getState().itemIndex,0);assert.equal(api.getState().phase,'show');});
test('no runtime network dependencies',()=>{const {html}=load();assert.doesNotMatch(html, /https?:\/\/|@import|fetch\s*\(|XMLHttpRequest|srcset\s*=|<script[^>]+src=/i);});
