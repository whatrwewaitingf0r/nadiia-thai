const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function load({supported=true,prefixed=false,throws=false}={}){
 const elements=new Map(),instances=[],spoken=[];
 const el=id=>{if(!elements.has(id))elements.set(id,{textContent:'',hidden:false,value:'',dataset:{},addEventListener(type,fn){this[type]=fn;},focus(){},setAttribute(){}});return elements.get(id);};
 class Recognition{constructor(){instances.push(this);}start(){if(throws)throw Error('unavailable');}abort(){this.aborted=true;}}
 const window={speechSynthesis:{cancel(){},speak(u){spoken.push(u);}}};
 if(supported)window[prefixed?'webkitSpeechRecognition':'SpeechRecognition']=Recognition;
 const context={window,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){}},console};
 vm.createContext(context);
 const html=fs.readFileSync('index.html','utf8');
 vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1]+'\nglobalThis.api={showQuiz,start,switchView,acceptedThai,getState:()=>({phase,itemIndex})};',context);
 return {api:context.api,el,instances,spoken,html};
}
const result=(r,text)=>r.onresult({results:[Object.assign([{transcript:text}],{isFinal:true})]});
test('Thai matching ignores spaces, accepts either script ending, rejects romanization and wrong tones',()=>{
 const {api}=load();const item={thai:'สวัสดีค่ะ/ครับ',roman:'sà-wàt-dii khà/kháp'};
 assert.ok(api.acceptedThai(item,'สวัสดี ค่ะ'));assert.ok(api.acceptedThai(item,'สวัสดีครับ'));
 assert.ok(!api.acceptedThai(item,item.roman));assert.ok(!api.acceptedThai(item,'สวัสดีคะ'));
});
for(const prefixed of [false,true])test(`microphone uses th-TH and advances on Thai only (prefixed=${prefixed})`,()=>{
 const {api,el,instances}=load({prefixed});api.showQuiz();assert.equal(el('latinFallback').hidden,true);
 el('say').click();const r=instances.at(-1);assert.equal(r.lang,'th-TH');assert.equal(r.interimResults,false);
 result(r,'สวัสดี ค่ะ');assert.equal(api.getState().itemIndex,1);assert.equal(api.getState().phase,'show');
});
test('wrong speech returns same card to study; stale results cannot advance a new quiz',()=>{
 const {api,el,instances}=load();api.showQuiz();el('say').click();const old=instances.at(-1),callback=old.onresult;
 api.start(1);api.showQuiz();assert.ok(old.aborted);callback({results:[[{transcript:'สวัสดีค่ะ'}]]});assert.equal(api.getState().itemIndex,0);
 el('say').click();result(instances.at(-1),'wrong');assert.equal(api.getState().phase,'show');assert.equal(api.getState().itemIndex,0);
});
test('unsupported recognition shows one-line explanation and working latin fallback',()=>{
 const {api,el}=load({supported:false});api.showQuiz();assert.equal(el('say').hidden,true);assert.equal(el('latinFallback').hidden,false);
 assert.match(el('voiceHint').textContent,/латиницей/);el('answer').value='sà-wàt-dii khà';el('quiz').submit({preventDefault(){}});assert.equal(api.getState().itemIndex,1);
});
test('permission errors, empty capture and thrown start keep quiz usable',()=>{
 for(const mode of ['error','end','throw']){const {api,el,instances}=load({throws:mode==='throw'});api.showQuiz();el('say').click();const r=instances.at(-1);
 if(mode==='error')r.onerror({error:'not-allowed'});if(mode==='end')r.onend();
 assert.equal(api.getState().phase,'quiz');assert.equal(el('say').disabled,false);assert.equal(el('latinFallback').hidden,false);assert.ok(el('notice').textContent);}
});
test('listen speaks Thai script, not romanization, in th-TH',()=>{
 const {el,spoken}=load();el('listen').click();assert.equal(spoken.length,1);assert.equal(spoken[0].text,'สวัสดีค่ะ');assert.equal(spoken[0].lang,'th-TH');
});
test('voice screen uses new copy and v5',()=>{const {html}=load();assert.match(html,/Сказать/);assert.match(html,/послушать/);assert.match(html,/<title>[^<]*v=5/);});

test('switching to alphabet stops recognition and ignores stale results',()=>{const {api,el,instances}=load();api.showQuiz();el('say').click();const old=instances.at(-1),callback=old.onresult;api.switchView('alphabet');assert.ok(old.aborted);callback({results:[[{transcript:'สวัสดีค่ะ'}]]});assert.equal(api.getState().itemIndex,0);assert.equal(el('alphabetPanel').hidden,false);});
