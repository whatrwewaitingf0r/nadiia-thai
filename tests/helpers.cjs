const fs=require('node:fs'),vm=require('node:vm');
module.exports=function load(storage=new Map()){
 const html=fs.readFileSync('index.html','utf8'),elements=new Map(),timers=new Map();let timerId=0;
 function node(){return {textContent:'',innerHTML:'',hidden:false,value:'',disabled:false,dataset:{},children:[],attrs:{},classes:new Set(),classList:{toggle(c,on){if(on===undefined)on=!this.owner.classes.has(c);on?this.owner.classes.add(c):this.owner.classes.delete(c)},add(...cs){cs.forEach(c=>this.owner.classes.add(c))},remove(...cs){cs.forEach(c=>this.owner.classes.delete(c))}},addEventListener(t,f){this[t]=f},focus(){},setAttribute(k,v){this.attrs[k]=v},append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns}}}
 const make=()=>{const n=node();n.classList.owner=n;return n};
 const el=id=>{if(!new RegExp('id=\"'+id+'\"').test(html)&&!/^lesson[0-3]$/.test(id))throw new Error('Missing DOM element: '+id);if(!elements.has(id))elements.set(id,make());return elements.get(id)};
 const context={document:{getElementById:el,querySelectorAll:()=>[],createElement:make,addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:f=>{timers.set(++timerId,f);return timerId},clearTimeout:id=>timers.delete(id),console};context.window=context;
 vm.createContext(context);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1]+`\nglobalThis.api={sets,lessons,start,switchView,flipCard,moveCard,setMode,newPairsRound,choosePair,consonants,alphabetDays,alphabetCards,alphabetStart,alphabetFlip,alphabetMove,getState:()=>({view,setIndex,itemIndex,flipped,mode}),alphabetState:()=>({...alphabetState}),pairState:()=>pairs};`,context);
 return {api:context.api,el,html,storage,flush(){const callbacks=[...timers.values()];timers.clear();callbacks.forEach(f=>f())}};
};
