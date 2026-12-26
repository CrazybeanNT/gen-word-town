import { C } from './constants.js?v=71';
import { esc, ic, fit, bar } from './ui.js?v=71';
import { weekday } from './days.js?v=71';
import { TITLES, need, fmt, titleAt, titleName, titleSoft, titleLines } from './xp.js?v=71';
import { streak } from './streak.js?v=71';
export const DAY=[0];for(let L=1;L<=100;L++)DAY[L]=Math.max(DAY[L-1]+1,Math.round(1000*Math.pow((L-1)/99,1.8)));DAY[100]=1000;
const MS=new Set([7,11,15,20,25,29,36,42,47,52,58,63,69,76,79,86,92,95,98,100]);
export const isMilestone=L=>MS.has(L);
// 0 = no streak yet
export function quillLevel(n){let L=0;while(L<100&&DAY[L+1]<=n)L++;return L}
export const shownLevel=(s,n)=>Math.max(quillLevel(n),C.QUILL_KEEP_BEST?+s.quillBest||0:0);
export const daysToNext=(L,n)=>L<100?DAY[L+1]-n:0;
export const nextText=(L,n)=>{const d=daysToNext(L,n);return d?d+' day'+(d===1?'':'s')+' to next upgrade':'Top level reached'};
export const quillName=L=>LV[Math.max(1,L)][0];
const I='#17153B',W='#FFFFFF',Y='#FFC72C',R='#C2361B',B='#2A3FDB',M='#4A4770';
const F="font-family:'Bricolage Grotesque',system-ui,sans-serif;font-weight:800";
const st=(w=3,c=I)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const n1=v=>Math.round(v*10)/10;
const rad=d=>d*Math.PI/180;
const CX=80,CY=74;
const P=(a,r,cx=CX,cy=CY)=>[n1(cx+Math.cos(rad(a))*r),n1(cy+Math.sin(rad(a))*r)];
const RB=['#E0284F','#FF8A1A','#FFD23F','#2FD07A','#2F7BFF','#9B5CFF'];
const GOLD=['#8A5A00','#FFD84A','#FFF6C2','#E0A820','#8A5A00'];
const STEEL=['#626A80','#E6E9F2','#FFFFFF','#A8AEC0','#626A80'];

// t: flat | metal | gem | irid | fire | energy ; a/b/c = halo, rays, plate colours ; k = spark colour
const MAT={
 goose:{n:'Goose',t:'flat',c:['#FFFFFF','#E6DFCC'],line:'#C9BFA6',shaft:'#F4EFE2'},
 swan:{n:'Swan',t:'flat',c:['#FFFFFF','#D5DDEB'],line:'#AFBACD',shaft:'#FFFFFF'},
 crow:{n:'Crow',t:'flat',c:['#3D3960','#1A1830'],line:'#77729F',shaft:'#B8B4DA'},
 jay:{n:'Jay',t:'flat',c:['#4D8BFF','#1F4FD6'],line:'#0F2A8A',shaft:'#E3ECFF'},
 pheasant:{n:'Pheasant',t:'flat',c:['#F59440','#C4561E'],line:'#5E200A',shaft:'#FFE1C2'},
 guinea:{n:'Guinea',t:'flat',c:['#59668A','#353F5C'],line:'#1E2540',shaft:'#DDE3F0'},
 peacock:{n:'Peacock',t:'flat',c:['#3CBF80','#17784F'],line:'#0B4A30',shaft:'#E8FFE8'},
 copper:{n:'Copper',t:'metal',g:['#7A2E12','#D9733F','#FFD2B0','#C25A2C','#7A2E12'],line:'#7A2E12'},
 bronze:{n:'Bronze',t:'metal',g:['#4A2C0A','#9C6424','#EDBE72','#86531A','#4A2C0A'],line:'#4A2C0A'},
 silver:{n:'Silver',t:'metal',g:['#5E6478','#C3C8D6','#FFFFFF','#A9AFC0','#5E6478'],line:'#5E6478'},
 gold:{n:'Gold',t:'metal',g:['#7A4A00','#E8A812','#FFF3A8','#D69A0A','#7A4A00'],line:'#7A4A00',a:'#FFF1B0',b:'#FFC72C',c:'#9E1C34'},
 jade:{n:'Jade',t:'gem',f:['#1F6E4E','#4FB088','#8EDDB5','#E2FBEE'],a:'#D8F7E6',b:'#4FB088',c:'#A31F2A'},
 sapphire:{n:'Sapphire',t:'gem',f:['#0A1E6E','#1F48E0','#5C86FF','#D2DFFF'],a:'#DCE6FF',b:'#5C86FF',c:'#E9EDF8'},
 ruby:{n:'Ruby',t:'gem',f:['#5E0616','#C8102E','#F2476A','#FFC9D4'],a:'#FFE0E6',b:'#F2476A',c:'#FFE7B0'},
 emerald:{n:'Emerald',t:'gem',f:['#033D29','#0B9A58','#3FE08F','#CCFFE6'],a:'#D6FFE9',b:'#3FE08F',c:'#17153B',k:W},
 platinum:{n:'Platinum',t:'metal',g:['#7C8299','#DCE0EC','#FFFFFF','#EEF0F8','#8A90A6'],line:'#7C8299',a:'#EEF0FF',b:'#C9CDE6',c:'#3B2A8C'},
 obsidian:{n:'Obsidian',t:'gem',f:['#07060F','#1E1A33','#3A3060','#B49BFF'],a:'#FFD9B0',b:'#FF7A1A',c:'#FF9A3C',k:'#B49BFF'},
 diamond:{n:'Diamond',t:'gem',f:['#7CC4E4','#C4EEFF','#FFFFFF','#FFFFFF'],a:'#E6F9FF',b:'#9EE6FF',c:'#1A2A8A',k:W},
 mithril:{n:'Mithril',t:'metal',g:['#2E4A78','#9CC8FF','#F0FAFF','#7FB0F0','#2E4A78'],line:'#2E4A78',a:'#E0F0FF',b:'#7FB0F0',c:'#0F5E5A',k:'#BFE3FF'},
 orichalcum:{n:'Orichalcum',t:'metal',g:['#6A1406','#E0562A','#FFD08A','#C8401C','#6A1406'],line:'#6A1406',a:'#FFE3C8',b:'#FF8A4A',c:'#3A0E06'},
 adamant:{n:'Adamant',t:'metal',g:['#140C30','#5B3FC4','#D8CCFF','#4A2FA8','#140C30'],line:'#140C30',a:'#E6DEFF',b:'#8E72F0',c:'#120A30',k:'#D8CCFF'},
 opal:{n:'Opal',t:'irid',g:['#DCEBFF','#FFFFFF','#FFE4F4','#E4FFF4','#D8E4FF'],a:'#FFFFFF',b:'#B8A8FF',c:'#2A3FDB',k:W},
 pearl:{n:'Pearl',t:'irid',g:['#F3DCE8','#FFFFFF','#FFF4E4','#FFFFFF','#E8E0F6'],a:'#FFF0F5',b:'#FFB8D9',c:'#5A1E4A',k:W},
 abalone:{n:'Abalone',t:'irid',g:['#163E66','#2FA3A8','#6E5CC8','#2FC09A','#163E66'],a:'#D9FFF6',b:'#3FD0C8',c:'#1A1450'},
 holo:{n:'Holo',t:'irid',g:['#9AA0B4','#FFFFFF','#C8CCD8','#FFFFFF','#9AA0B4'],a:'#FFFFFF',b:'#C8CCD8',c:'#17153B',rb:1,k:W},
 starmetal:{n:'Starmetal',t:'metal',g:['#0E0C24','#3A3470','#8C84D8','#2A2558','#0E0C24'],line:'#0E0C24',spk:1,a:'#E0DCFF',b:'#9B8CFF',c:'#0E0C24',k:W},
 moonstone:{n:'Moonstone',t:'irid',g:['#B8D0F5','#F4F9FF','#CFE3FF','#FFFFFF','#A8C2EE'],a:'#EAF3FF',b:'#A9C8FF',c:'#1A2250',k:W},
 dragonglass:{n:'Dragonglass',t:'gem',f:['#041F14','#0B4A30','#178A55','#7CFFC0'],a:'#D0FFE6',b:'#2FD08A',c:'#06140E',k:'#7CFFC0'},
 sunstone:{n:'Sunstone',t:'gem',f:['#8A2A00','#E8651A','#FFB24A','#FFF0B0'],spk:1,a:'#FFE9C0',b:'#FF9A3C',c:'#5A1A06'},
 fire:{n:'Fire',t:'fire',g:['#9E1A10','#E8401C','#FF8A1A','#FFD23F'],core:'#FFF1A0',a:'#FFD0A0',b:'#FF6A1A',c:'#2A0E1E',k:'#FFD23F'},
 bluefire:{n:'Blue Fire',t:'fire',g:['#10208A','#1F55FF','#2EC5FF','#C8F6FF'],core:'#FFFFFF',a:'#C8F0FF',b:'#2EC5FF',c:'#0A0C2E',k:'#9BF0FF'},
 storm:{n:'Lightning',t:'energy',g:['#E8A800','#FFE34D','#FFFBD0'],dir:'y',a:'#FFF6A0',b:'#FFE34D',c:'#2E1F6E',k:'#FFF36B'},
 witchfire:{n:'Witchfire',t:'fire',g:['#0B4A1F','#16A34A','#7CFF6B','#E6FFB0'],core:'#F4FFD8',a:'#D8FFC0',b:'#5BE84A',c:'#0A1F10',k:'#B8FF6B'},
 plasma:{n:'Plasma',t:'energy',g:['#7A1BFF','#FF2FD0','#FFFFFF','#3FF2FF','#2A3FDB'],dir:'x',a:'#FFD0F5',b:'#FF2FD0',c:'#140A33',k:'#7CF6FF'},
 void:{n:'Void',t:'energy',g:['#8A5CFF','#1A0E40','#05030E','#1A0E40','#8A5CFF'],dir:'x',a:'#D8C8FF',b:'#8A5CFF',c:'#05030E',k:'#C8A8FF',spk:1},
 aurora:{n:'Aurora',t:'energy',g:['#0F8A6A','#3FF2A8','#8CE0FF','#FF7AD9'],dir:'y',a:'#C8FFE8',b:'#3FF2A8',c:'#0A1E2E',k:'#8CFFD9'},
 solar:{n:'Solar',t:'fire',g:['#C2361B','#FF9A1A','#FFE27A','#FFFFFF'],core:'#FFFFFF',a:'#FFF6C2',b:'#FFD23F',c:'#3A1A00',k:'#FFF6C2'},
 starlight:{n:'Starlight',t:'energy',g:['#5A78FF','#C8D6FF','#FFFFFF','#C8D6FF','#5A78FF'],dir:'x',spk:1,a:'#E6EEFF',b:'#A8BCFF',c:'#0E1240',k:W},
 nebula:{n:'Nebula',t:'energy',g:['#FF7AD9','#9B5CFF','#2A3FDB','#120A40'],dir:'r',spk:1,a:'#FFD0F0',b:'#FF7AD9',c:'#120A30',k:'#FFB8EC'},
 supernova:{n:'Supernova',t:'energy',g:['#FFFFFF','#FFF1A0','#FF8A1A','#C2361B'],dir:'r',a:'#FFFFFF',b:'#FFD23F',c:'#1A0A20',k:W},
 celestial:{n:'Celestial',t:'metal',g:['#0E1660','#2F5BFF','#D8E4FF','#2F5BFF','#0E1660'],line:'#0E1660',spk:1,a:'#E0E8FF',b:'#5C86FF',c:'#0E1240',k:'#FFE27A'},
 eternal:{n:'Eternal',t:'fire',g:['#B07A00','#FFD23F','#FFF6C2','#FFFFFF'],core:'#FFFFFF',a:'#FFF6C2',b:'#FFE27A',c:'#3A0A2A',k:'#FFFFFF'},
 phoenix:{n:'Phoenix',t:'fire',g:['#7A0A1A','#C2361B','#FF7A1A','#FFD23F'],core:'#FFF1A0',a:'#FFE0B0',b:'#FF7A1A',c:'#3A0A2A',k:'#FFD23F'},
};

const LV=[null,
['Pencil Stub',{k:'stub'}],
['Pencil',{k:'pencil'}],
["Editor's Pencil",{pc:'red',eraser:1}],
['Goose Quill',{k:'quill',mat:'goose',shape:'goose',nib:'cut'}],
['Dipped Quill',{ink:'#2A3FDB'}],
['Swan Quill',{mat:'swan',shape:'swan'}],
['Steel Nib',{nib:'steel',ink:null}],
['Crow Quill',{mat:'crow'}],
['Gilt Crow',{nib:'gold',band:1}],
['Jay Quill',{mat:'jay'}],
['Barred Jay',{pat:'bars'}],
['Pheasant Quill',{mat:'pheasant',pat:'chev'}],
['Guinea Quill',{mat:'guinea',pat:'dots'}],
['Peacock Quill',{mat:'peacock',pat:'eye'}],
['Jewelled Peacock',{gems:{t:'row',c:['#E0284F','#2F5BFF','#FFC72C']}}],
['Copper Quill',{mat:'copper',nib:'mat',pat:'engrave',gems:{t:'row',c:['#3FD0BC','#3FD0BC','#3FD0BC']}}],
['Bronze Quill',{mat:'bronze',gems:{t:'big',c:['#12B76A']}}],
['Silver Quill',{mat:'silver',pat:'filigree',gems:{t:'trio',c:['#2F5BFF','#7FA6FF','#7FA6FF']}}],
['Gold Quill',{mat:'gold',pat:null,gems:{t:'big',c:['#E0284F']}}],
['Haloed Gold',{bg:'halo'}],
['Sunray Gold',{bg:'rays'}],
['Jade Quill',{mat:'jade',gems:{t:'big',c:['#E0284F']}}],
['Jade Star',{bg:'star8'}],
['Sapphire Quill',{mat:'sapphire',gems:{t:'big',c:['#EAF6FF']}}],
['Sapphire Inkwell',{base:'well'}],
['Ruby Quill',{mat:'ruby'}],
['Ruby Medallion',{bg:'medal'}],
['Emerald Quill',{mat:'emerald',gems:{t:'big',c:['#FFD23F']}}],
['Sparkling Emerald',{fx:1}],
['Platinum Quill',{mat:'platinum',gems:{t:'trio',c:['#2F5BFF','#9EC0FF','#9EC0FF']}}],
['Dripping Platinum',{nfx:'drip'}],
['Obsidian Quill',{mat:'obsidian',gems:{t:'big',c:['#A86BFF']}}],
['Ember Obsidian',{nfx:'embers'}],
['Diamond Quill',{mat:'diamond',nfx:null,gems:{t:'big',c:['#FF6FB5']}}],
['Brilliant Diamond',{bg:'rosette'}],
['Wordsmith',{word:'word'}],
['Mithril Quill',{mat:'mithril',word:'lore',gems:{t:'big',c:['#EAF6FF']}}],
['Mithril Sun',{bg:'sun'}],
['Orichalcum Quill',{mat:'orichalcum',word:'saga',gems:{t:'big',c:['#3FD0BC']}}],
['Orichalcum Crest',{bg:'shield'}],
['Adamant Quill',{mat:'adamant',word:'myth',gems:{t:'trio',c:['#FF6FB5','#FFD23F','#FFD23F']}}],
['Opal Quill',{mat:'opal',gems:{t:'big',c:['#FF6FB5']}}],
['Pearl Quill',{mat:'pearl',word:'muse'}],
['Abalone Quill',{mat:'abalone',gems:{t:'big',c:['#FFD23F']}}],
['Holo Quill',{mat:'holo',word:'epic',gems:{t:'big',c:['#2F7BFF']}}],
['Holo Burst',{bg:'holo'}],
['Spellbound',{orbit:1,frame:1}],
['Starmetal Quill',{mat:'starmetal',word:'rune',gems:{t:'big',c:['#B49BFF']}}],
['Starmetal Crest',{bg:'star12'}],
['Moonstone Quill',{mat:'moonstone',word:'tale',gems:{t:'big',c:['#7FA6FF']}}],
['Moonrise',{bg:'crescent'}],
['Petal Storm',{weather:'petals'}],
['Dragonglass Quill',{mat:'dragonglass',weather:'letters',word:'ode',gems:{t:'big',c:['#E0284F']}}],
['Dragon Scale',{bg:'scales'}],
['Sunstone Quill',{mat:'sunstone',weather:'motes',word:'hymn',gems:{t:'big',c:['#2F7BFF']}}],
['Golden Inkwell',{base:'goldwell',bg:'sun'}],
['Starfall',{weather:'stars',bg:'star12'}],
['Fire Quill',{mat:'fire',shape:'flame',laurel:1,frame:0,nfx:null,bg:'ember',weather:'embers',gems:{t:'big',c:['#FFF1A0']},pat:null}],
['Blazing Quill',{flames:1,bg:'burst'}],
['Brazier',{base:'brazier',bg:'shield'}],
['Blue Flame',{mat:'bluefire',gems:{t:'big',c:['#FFFFFF']}}],
['Blue Blaze',{bg:'burst'}],
['Stormfire',{arcs:1,bg:'storm'}],
['Thunder Quill',{mat:'storm',shape:'bolt',flames:0,bg:'storm',weather:'rain'}],
['Storm Front',{clouds:1}],
['Witchfire',{mat:'witchfire',shape:'flame',flames:1,clouds:0,weather:'embers'}],
['Witch Cauldron',{base:'cauldron',bg:'crescent'}],
['Plasma Quill',{mat:'plasma',shape:'swan',flames:0,bg:'rings',gems:{t:'big',c:['#FFFFFF']}}],
['Winged Quill',{wings:'white',base:null,laurel:0,arcs:2}],
['Plasma Wings',{wings:'plasma'}],
['Void Quill',{mat:'void',bg:'void',gems:{t:'big',c:['#C8A8FF']}}],
['Event Horizon',{bg:'hole'}],
['Aurora Quill',{mat:'aurora',gems:{t:'big',c:['#FF7AD9']}}],
['Northern Lights',{bg:'aurora'}],
['Aurora Wings',{wings:'aurora',bg:'star8'}],
['Ink Sprite',{buddy:'sprite'}],
['Solar Quill',{mat:'solar',shape:'flame',flames:1,bg:'ember',gems:{t:'big',c:['#E0284F']}}],
['Paper Owl',{buddy:'owl',bg:'sun'}],
['Twin Quills',{twin:1,base:null,arcs:0,orbit:0}],
['Fire & Ice',{twin2:'bluefire',banner:'ice'}],
['Starlight Quill',{mat:'starlight',shape:'swan',flames:0,twin2:null,bg:'star12',gems:{t:'big',c:['#7FA6FF']}}],
['Dragonling',{buddy:'dragon',banner:'royal'}],
['Nebula Quill',{mat:'nebula',gems:{t:'big',c:['#FFD23F']}}],
['Nebula Wings',{wings:'nebula',banner:'rose'}],
['Midnight Banner',{banner:'night'}],
['Cosmic Quill',{cosmos:'stars',orbit:0}],
['Ringed Planet',{planet:1}],
['Galaxy Quill',{cosmos:'galaxy'}],
['Supernova',{mat:'supernova',gems:{t:'big',c:['#2F7BFF']}}],
['Eclipse',{cosmos:'eclipse'}],
['Celestial Quill',{mat:'celestial',gems:{t:'trio',c:['#2F5BFF','#E0284F','#E0284F']}}],
['Rune Circle',{runes:1,orbit:0,laurel:0,frame:0}],
['Astral Runes',{runes:2}],
['Seraph Wings',{wings:'seraph'}],
['Prism Quill',{prism:1,runes:0}],
['Rainbow Prism',{prism:2}],
['Phoenix Quill',{mat:'phoenix',shape:'plume3',flames:1,gems:{t:'heart',c:['#E0284F']}}],
['Crowned Phoenix',{crown:1,cycle:1,prism:0}],
['Phoenix Wings',{wings:'phoenix'}],
['The Thousand',{final:1,mat:'eternal',arcs:0,planet:0,cycle:0}],
];
const WORDS='word lore tale saga myth muse epic rune ode hymn verse fable canon spell rhyme ballad poem quest sonnet legend oracle anthem elegy psalm riddle omen parable aria credo maxim incant grimoire codex odyssey lyric cipher scroll idyll rhapsody tome epigram chronicle prophecy lexicon manifesto treatise almanac libretto compendium testament starsong canticle epiphany genesis apocrypha scripture incantation covenant revelation masterwork eternity rebirth coronation'.split(' ').concat(['magnum opus']);
const BAN={ice:['#CDEFFF',I],royal:['#5B3FC4',Y],rose:['#FF9EC8',I],night:['#1A1650',Y]};
const STATE=[{}];for(let L=1;L<=100;L++)STATE[L]=Object.assign({},STATE[L-1],LV[L][1]);
function lg(id,stops,x1=0,y1=0,x2=1,y2=0){return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map((s,i)=>Array.isArray(s)?`<stop offset="${s[0]}" stop-color="${s[1]}"/>`:`<stop offset="${n1(i/(stops.length-1))}" stop-color="${s}"/>`).join('')}</linearGradient>`}
function rg(id,stops,cx=.5,cy=.4,r=.7){return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((s,i)=>`<stop offset="${n1(i/(stops.length-1))}" stop-color="${s}"/>`).join('')}</radialGradient>`}
function star4(x,y,s,f=Y,cls='tw',d=0){return `<path class="${cls}" style="animation-delay:${d}s" d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${f}" ${st(1.6)}/>`}
function rays(n,r,fill,cls='spin',sw=2){let o='';for(let i=0;i<n;i++){const a0=i*360/n,a1=a0+180/n,[x0,y0]=P(a0,r),[x1,y1]=P(a1,r);o+=`<path d="M${CX} ${CY}L${x0} ${y0}L${x1} ${y1}Z" fill="${Array.isArray(fill)?fill[i%fill.length]:fill}" ${st(sw)}/>`}return `<g class="${cls}" style="transform-origin:${CX}px ${CY}px">${o}</g>`}
function starP(n,R,r,rot=-90,cx=CX,cy=CY){let d='';for(let i=0;i<n*2;i++){const [x,y]=P(rot+i*180/n,i%2?r:R,cx,cy);d+=(i?'L':'M')+x+' '+y}return d+'Z'}
function wavy(n,R,b,cx=CX,cy=CY){let d='';for(let i=0;i<=n;i++){const a=i*360/n,[x,y]=P(a,R,cx,cy);if(!i){d='M'+x+' '+y;continue}const [qx,qy]=P(a-180/n,R+b,cx,cy);d+=`Q${qx} ${qy} ${x} ${y}`}return d+'Z'}
const circ=(r,fill,w=3,cx=CX,cy=CY,extra='')=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${w?st(w):''} ${extra}/>`;
function crown(cx,top,w,u){return `<path d="M${cx-w} ${top+20}L${cx-w-2} ${top+3}L${cx-w/2} ${top+11}L${cx} ${top-3}L${cx+w/2} ${top+11}L${cx+w+2} ${top+3}L${cx+w} ${top+20}Z" fill="url(#gd${u})" ${st(2.8)}/>
 <circle cx="${cx}" cy="${top+14}" r="3.6" fill="#E0284F" ${st(1.6)}/><circle cx="${cx-w*.55}" cy="${top+15}" r="2.6" fill="#2F7BFF" ${st(1.4)}/><circle cx="${cx+w*.55}" cy="${top+15}" r="2.6" fill="#2FD07A" ${st(1.4)}/>
 <circle cx="${cx}" cy="${top-4}" r="2.6" fill="${W}" ${st(1.4)}/>`}

// local coords: pointing up, nib at bottom
const SH={
 goose:{d:'M0 -66 C9 -58 20 -44 22 -26 L11 -19 L23 -11 C24 5 15 24 2 34 L-2 34 C-14 28 -22 16 -23 6 L-12 3 L-23 -6 C-23 -30 -12 -52 0 -66Z',shaft:'M0 34 L0 -60',bot:34},
 swan:{d:'M-6 -74 C10 -66 26 -50 28 -28 L15 -21 L29 -12 C30 6 18 26 2 36 L-2 36 C-18 28 -28 14 -29 2 L-15 -2 L-29 -11 C-30 -36 -22 -60 -6 -74Z',shaft:'M0 36 Q1 -30 -5 -68',bot:36},
 flame:{d:'M0 -78 C6 -68 12 -66 18 -70 C16 -58 24 -48 27 -38 C31 -42 33 -46 33 -52 C38 -34 29 -20 27 -8 C31 -11 34 -16 35 -21 C37 0 24 22 2 36 L-2 36 C-24 22 -35 0 -33 -18 C-30 -13 -27 -10 -24 -8 C-29 -24 -35 -36 -28 -54 C-26 -47 -23 -42 -19 -40 C-21 -56 -12 -68 0 -78Z',shaft:'M0 36 Q0 -20 0 -60',bot:36},
 bolt:{d:'M0 -76 L15 -52 L8 -50 L27 -26 L16 -24 L31 0 L18 2 L2 36 L-2 36 L-21 6 L-10 4 L-29 -20 L-17 -22 L-25 -46 L-12 -48Z',shaft:'M0 36 L-6 8 L6 2 L-5 -26 L5 -32 L0 -64',bot:36},
};
SH.plume3=SH.swan;
const FACETS=[['0,-78 31,-28 0,-34',2],['0,-34 31,-28 31,-6 0,2',1],['0,2 31,-6 31,10 2,38',0],['0,-78 -31,-10 0,-42',3],['0,-42 -31,-10 -31,6 0,8',2],['0,8 -31,6 -2,38',1]];
const SPECKS=[[-12,-30],[8,-50],[14,-10],[-16,4],[6,18],[-4,-58],[18,-30],[-20,-14]];
function fillDefs(m,id,D){
 if(m.t==='flat')D.push(lg('f'+id,[[0,m.c[0]],[.5,m.c[0]],[.5,m.c[1]],[1,m.c[1]]]));
 else if(m.t==='metal'||m.t==='irid')D.push(lg('f'+id,m.g));
 else if(m.t==='fire'||(m.t==='energy'&&m.dir==='y'))D.push(lg('f'+id,m.g,0,1,0,0));
 else if(m.t==='energy'&&m.dir==='r')D.push(rg('f'+id,m.g,.5,.35,.8));
 else if(m.t==='energy')D.push(lg('f'+id,m.g));
}
function nibSvg(s,m,id,D,bot){
 if(s.nib==='cut'){const f=s.ink||m.shaft||'#F4EFE2';return `<path d="M-3.5 ${bot-2}L3.5 ${bot-2}L3.2 ${bot+14}L0 ${bot+30}L-1.2 ${bot+17}L-3.2 ${bot+14}Z" fill="${f}" ${st(2.5)}/>`}
 const g=s.nib==='steel'?STEEL:s.nib==='mat'&&m.t==='metal'?m.g:GOLD;D.push(lg('n'+id,g));
 return `<rect x="-6" y="${bot-3}" width="12" height="7" rx="1.5" fill="${g[0]}" ${st(2.2)}/><path d="M-10 ${bot+3}C-10 ${bot+12} -6 ${bot+18} 0 ${bot+32}C6 ${bot+18} 10 ${bot+12} 10 ${bot+3}Z" fill="url(#n${id})" ${st(2.6)}/>
 <path d="M0 ${bot+15}L0 ${bot+30}" stroke="${I}" stroke-width="1.6"/><circle cx="0" cy="${bot+13}" r="2.4" fill="${I}"/><path d="M-6 ${bot+6}L-4.5 ${bot+14}" stroke="${W}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`;
}
function patSvg(p,m,shape){
 const dk=m.line||'#222';let o='';
 if(p==='bars'){for(const y of [-58,-42,-26,-10,6,22])o+=`<rect x="-40" y="${y}" width="80" height="7" fill="#0B1440"/><rect x="-40" y="${y+7}" width="80" height="3" fill="${W}"/>`}
 if(p==='chev'){for(const y of [-56,-38,-20,-2,16])o+=`<path d="M-36 ${y+14}L0 ${y}L36 ${y+14}" fill="none" stroke="${dk}" stroke-width="5"/>`}
 if(p==='dots'){let r=0;for(let y=-64;y<=32;y+=11,r++)for(let x=-30+(r%2)*6;x<=30;x+=12)o+=`<circle cx="${x}" cy="${y}" r="2.8" fill="${W}"/>`}
 if(p==='eye'){const ey=-44;o+=`<ellipse cx="-2" cy="${ey}" rx="16" ry="19" fill="#D4B82A" ${st(1.6)}/><ellipse cx="-2" cy="${ey+1}" rx="11.5" ry="14" fill="#1E9A72"/><ellipse cx="-2" cy="${ey+2}" rx="7.5" ry="9" fill="#1F48E0"/><ellipse cx="-2" cy="${ey+3}" rx="3.8" ry="4.6" fill="#0A0F3A"/>`;
  for(const y of [-14,0,14])o+=`<path d="M0 ${y}L-24 ${y-10}M0 ${y}L24 ${y-10}" stroke="#0B4A30" stroke-width="2"/>`}
 if(p==='engrave'){for(let y=-60;y<=30;y+=8)o+=`<path d="M0 ${y}L-30 ${y-12}M0 ${y}L30 ${y-12}" stroke="${dk}" stroke-width="1.6" opacity=".55"/>`}
 if(p==='filigree'){for(const [x,y,s] of [[-12,-40,1],[12,-20,-1],[-13,0,1],[12,18,-1],[6,-52,-1]])o+=`<path d="M${x} ${y}c${6*s} -6 ${12*s} 0 ${8*s} 5c${-3*s} 3 ${-7*s} 0 ${-4*s} -3" fill="none" stroke="${dk}" stroke-width="2"/>`}
 return o;
}
function gemSvg(g,bot){
 if(!g)return '';
 const gem=(x,y,r,c)=>{let d='';for(let i=0;i<8;i++){const a=rad(22.5+i*45);d+=(i?'L':'M')+n1(x+Math.cos(a)*r)+' '+n1(y+Math.sin(a)*r)}return `<path d="${d}Z" fill="${c}" ${st(1.8)}/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${n1(r*.3)}" fill="${W}" opacity=".9"/>`};
 if(g.t==='row')return [-40,-16,8].map((y,i)=>`<circle cx="0" cy="${y}" r="9" fill="#FFD84A" ${st(2.2)}/>`+gem(0,y,6.4,g.c[i])).join('');
 if(g.t==='big')return `<circle cx="0" cy="8" r="13" fill="#FFD84A" ${st(2.4)}/>`+gem(0,8,9.5,g.c[0]);
 if(g.t==='trio')return `<circle cx="0" cy="10" r="11" fill="#FFD84A" ${st(2.2)}/>`+gem(0,10,8,g.c[0])+[-16,-36].map((y,i)=>`<circle cx="0" cy="${y}" r="7" fill="#FFD84A" ${st(1.8)}/>`+gem(0,y,5,g.c[i+1])).join('');
 if(g.t==='heart'){const h=(k,f,w)=>`<path d="M0 ${8+9*k}C${-14*k} ${8-1*k} ${-14*k} ${8-13*k} ${-6*k} ${8-13*k}C${-2*k} ${8-13*k} 0 ${8-9*k} 0 ${8-8*k}C0 ${8-9*k} ${2*k} ${8-13*k} ${6*k} ${8-13*k}C${14*k} ${8-13*k} ${14*k} ${8-1*k} 0 ${8+9*k}Z" fill="${f}" ${st(w)}/>`;return h(1.25,'#FFD84A',2.4)+h(.85,g.c[0],1.6)+`<circle cx="-4" cy="2" r="2" fill="${W}"/>`}
 return '';
}
function featherSvg(s,m,id,D,small){
 const sh=SH[s.shape],bot=sh.bot;fillDefs(m,id,D);
 D.push(`<clipPath id="c${id}"><path d="${sh.d}"/></clipPath>`);
 const fill=m.t==='gem'?m.f[1]:`url(#f${id})`;let o='';
 if(s.shape==='plume3')for(const a of [-30,30])o+=`<g transform="rotate(${a} 0 ${bot}) translate(0 ${bot}) scale(.72) translate(0 ${-bot})"><path d="${sh.d}" fill="${m.g[1]}" ${st(3.4)}/><path d="${sh.shaft}" stroke="${m.g[3]}" stroke-width="2"/></g>`;
 o+=nibSvg(s,m,id,D,bot);
 o+=`<path d="${sh.d}" fill="${fill}" ${st(3.2)}/>`;
 let cl='';
 if(m.t==='gem'){cl+=FACETS.map(([p,k])=>`<polygon points="${p}" fill="${m.f[k]}"/>`).join('')+`<polygon points="-11,-52 -6,-64 -3,-46" fill="${W}" opacity=".85"/>`}
 if(s.ink)cl+=`<path d="M-40 10Q-20 2 0 10T40 10L40 60L-40 60Z" fill="${s.ink}"/>`;
 if(s.pat&&m.t!=='fire')cl+=patSvg(s.pat,m,s.shape);
 if(m.t==='fire')cl+=`<g transform="translate(0 16) scale(.55)"><path d="${SH.flame.d}" fill="${m.core}" opacity=".95"/></g>`;
 if(m.spk&&!small)cl+=SPECKS.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.5:2.3}" fill="${W}"/>`).join('');
 if(m.t==='irid'){D.push(lg('ir'+id,m.rb?['#FF5C8A','#FFD23F','#3FF2A8','#3FB8FF','#B06BFF','#FF5C8A']:['#FF9EC8','#FFF2A0','#9EFFD8','#9EC8FF','#E0A8FF','#FF9EC8'],0,0,1,1));cl+=`<rect class="irid" x="-70" y="-100" width="140" height="160" fill="url(#ir${id})" opacity="${m.rb?.6:.5}"/>`}
 if(cl)o+=`<g clip-path="url(#c${id})">${cl}</g>`;
 if(m.t==='flat'||m.t==='metal'||m.t==='irid'){const lc=m.line||'#888';if(!s.pat||s.pat==='engrave'||s.pat==='filigree')o+=`<path d="M1 -40L16 -50M1 6L18 -4M0 22L12 14M-1 -34L-18 -44M0 20L-14 10" stroke="${lc}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`}
 const sc=s.band&&m.t==='flat'?'#FFD84A':m.t==='flat'?m.shaft:m.t==='metal'||m.t==='irid'?m.g[2]:m.t==='gem'?m.f[3]:m.t==='fire'?m.core:W;
 o+=`<path d="${sh.shaft}" fill="none" stroke="${I}" stroke-width="${s.band&&m.t==='flat'?7:5}" stroke-linecap="round"/><path d="${sh.shaft}" fill="none" stroke="${sc}" stroke-width="${s.band&&m.t==='flat'?4:2.4}" stroke-linecap="round"/>`;
 if(s.band)o+=`<rect x="-9" y="${bot-8}" width="18" height="9" rx="2" fill="#FFD84A" ${st(2.4)}/>`;
 o+=gemSvg(s.gems,bot);
 if(s.flames&&m.t==='fire'){const T='M-8 0C-12 -9 -7 -15 -2 -25C-1 -17 3 -16 5 -21C10 -13 11 -5 8 0Z';
  const pts=small?[[31,-30,62],[-31,-24,-62],[0,-76,0]]:[[31,-30,62],[34,-4,82],[-31,-24,-62],[-33,4,-84],[0,-76,0]];
  o+=pts.map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r})"><g class="flick" style="animation-delay:${(i*.11).toFixed(2)}s"><path d="${T}" fill="${m.g[2]}" ${st(2)}/><path d="M-4 0C-5 -5 -3 -8 -1 -12C0 -8 3 -8 4 -10C5 -6 5 -2 4 0Z" fill="${m.core}"/></g></g>`).join('')}
 return o;
}
function pencilSvg(s){
 const stub=s.k==='stub',len=stub?26:76,col=s.pc==='red'?'#E0402A':Y,dk=s.pc==='red'?'#A8281A':'#E0A800',e=s.eraser?22:0;
 const off=-((-len-e)+48)/2;let o=`<g transform="translate(0 ${n1(off)})">`;
 o+=`<path d="M-11 24Q-7.3 28 -3.7 24Q0 28 3.7 24Q7.3 28 11 24L0 48Z" fill="#F2C894" ${st(3)}/><path d="M-4.1 39L4.1 39L0 48Z" fill="${M}" ${st(1.5)}/>`;
 const top=stub?`L11 ${-len}L6 ${-len-4}L2 ${-len+1}L-3 ${-len-4}L-11 ${-len}`:`L11 ${-len}L-11 ${-len}`;
 o+=`<path d="M-11 24L11 24${top}Z" fill="${col}" ${st(3)}/><path d="M-3.7 22V${-len+(stub?2:0)}M3.7 22V${-len+(stub?2:0)}" stroke="${dk}" stroke-width="2"/>`;
 if(s.eraser)o+=`<rect x="-11" y="${-len-9}" width="22" height="9" fill="#FFD84A" ${st(2.5)}/><path d="M-11 ${-len-4.5}H11" stroke="${I}" stroke-width="1.5"/><rect x="-11" y="${-len-22}" width="22" height="13" rx="4" fill="#F28CA6" ${st(3)}/>`;
 return o+'</g>';
}

function bgSvg(s,m,u,small){
 const a=m.a||'#FFF1B0',b=m.b||Y,c=m.c||I;let o='';const t=s.bg;
 if(!t)return '';
 if(t==='halo')return circ(56,a,3)+`<circle cx="${CX}" cy="${CY}" r="46" fill="none" stroke="${b}" stroke-width="4"/>`;
 if(t==='rays')return rays(16,78,b)+circ(54,a,3)+`<circle cx="${CX}" cy="${CY}" r="45" fill="none" stroke="${b}" stroke-width="4"/>`;
 if(t==='star8')return `<g class="spin" style="transform-origin:${CX}px ${CY}px"><path d="${starP(8,79,48)}" fill="${b}" ${st(2.6)}/></g>`+circ(50,a,3);
 if(t==='medal')return rays(16,78,b)+circ(57,`url(#rm${u})`,3.5)+circ(46,c,2.5);
 if(t==='rosette')return rays(24,79,RB,'spin',1.8)+`<path d="${starP(12,63,54)}" fill="${b}" ${st(3)}/>`+circ(45,c,2.5);
 if(t==='sun')return rays(16,79,'#FFD23F')+`<path d="${wavy(14,60,8)}" fill="url(#gd${u})" ${st(3)}/>`+circ(45,c,2.5);
 if(t==='shield')return `<path d="M80 14L130 26C130 72 114 110 80 130C46 110 30 72 30 26Z" fill="url(#rm${u})" ${st(3.5)}/><path d="M80 24L120 34C120 70 108 100 80 117C52 100 40 70 40 34Z" fill="${c}" ${st(2.5)}/>`;
 if(t==='holo')return rays(16,79,RB)+circ(56,`url(#rbw${u})`,3.5)+circ(46,c,2.5);
 if(t==='star12')return `<path d="${starP(12,80,56)}" fill="url(#gd${u})" ${st(3)}/>`+circ(48,c,3);
 if(t==='crescent')return rays(16,78,b)+circ(56,`url(#rm${u})`,3.5)+circ(46,c,2.5)+`<g data-front="1"><path d="M30 4A24 24 0 1 0 30 52A14 24 0 0 1 30 4Z" fill="#F4F8FF" ${st(3)}/><circle cx="17" cy="24" r="3" fill="#C8D6F0"/><circle cx="20" cy="38" r="2" fill="#C8D6F0"/></g>`;
 if(t==='scales'){let sc='';for(let y=24;y<=130;y+=13)for(let x=24+((y-24)/13%2)*9;x<=140;x+=18)sc+=`<path d="M${x-9} ${y}A9 9 0 0 0 ${x+9} ${y}" fill="none" stroke="${b}" stroke-width="3.4"/>`;
  return rays(16,78,b)+circ(56,`url(#rm${u})`,3.5)+`<clipPath id="sc${u}"><circle cx="${CX}" cy="${CY}" r="46"/></clipPath>`+circ(46,c,2.5)+`<g clip-path="url(#sc${u})">${sc}</g>`}
 if(t==='ember'||t==='burst'||t==='storm'){
  o+=`<g class="spin" style="transform-origin:${CX}px ${CY}px"><path d="${starP(t==='burst'?20:14,79,t==='burst'?60:62)}" fill="${b}" ${st(2.6)}/></g>`;
  if(t==='burst'){const T='M-10 0C-15 -11 -9 -19 -3 -31C-1 -21 4 -20 6 -26C12 -16 14 -6 10 0Z';o=`<path d="${starP(14,70,58)}" fill="${b}" ${st(2.4)}/>`;for(let i=0;i<12;i++){const a2=i*30,[x,y]=P(a2,52);o+=`<g transform="translate(${x} ${y}) rotate(${a2+90})"><g class="flick" style="animation-delay:${(i%4)*.1}s"><path d="${T}" fill="${b}" ${st(2.2)}/><path d="M-5 0C-6 -6 -4 -10 -1 -16C0 -10 3 -10 4 -13C6 -8 6 -3 5 0Z" fill="${a}"/></g></g>`}}
  return o+circ(54,`url(#bp${u})`,3.5)+`<circle cx="${CX}" cy="${CY}" r="49" fill="none" stroke="${b}" stroke-width="3" opacity=".8"/>`}
 if(t==='rings')return circ(56,`url(#bp${u})`,3.5)+[0,60,120].map(r=>`<ellipse cx="${CX}" cy="${CY}" rx="70" ry="22" fill="none" stroke="${I}" stroke-width="7" transform="rotate(${r} ${CX} ${CY})"/><ellipse cx="${CX}" cy="${CY}" rx="70" ry="22" fill="none" stroke="${r?m.k||b:b}" stroke-width="3.5" transform="rotate(${r} ${CX} ${CY})"/>`).join('');
 if(t==='void')return rays(12,79,I,'spin',0).replace(/fill="#17153B"/g,`fill="${b}" opacity=".5"`)+circ(56,c,3.5)+`<circle cx="${CX}" cy="${CY}" r="51" fill="none" stroke="${b}" stroke-width="5"/><circle cx="${CX}" cy="${CY}" r="44" fill="none" stroke="${a}" stroke-width="1.5" opacity=".6"/>`;
 if(t==='hole'){const ring=(half)=>`<path d="${half?'M6 74A74 20 0 0 0 154 74':'M6 74A74 20 0 0 1 154 74'}" fill="none" stroke="${I}" stroke-width="13" transform="rotate(-16 80 74)"/><path d="${half?'M6 74A74 20 0 0 0 154 74':'M6 74A74 20 0 0 1 154 74'}" fill="none" stroke="url(#acc${u})" stroke-width="8" transform="rotate(-16 80 74)"/>`;
  return ring(0)+circ(52,c,3.5)+`<circle cx="${CX}" cy="${CY}" r="47" fill="none" stroke="${b}" stroke-width="4"/>`+`<g data-front="1">${ring(1)}</g>`}
 if(t==='aurora')return `<clipPath id="au${u}"><circle cx="${CX}" cy="${CY}" r="79"/></clipPath><g clip-path="url(#au${u})"><g class="irid">`+
  [['#3FF2A8',14],['#8CE0FF',34],['#FF7AD9',54],['#3FF2A8',100]].map(([col,y])=>`<path d="M-30 ${y}C10 ${y-20} 40 ${y+16} 80 ${y-4}S150 ${y-18} 190 ${y}" fill="none" stroke="${I}" stroke-width="20"/><path d="M-30 ${y}C10 ${y-20} 40 ${y+16} 80 ${y-4}S150 ${y-18} 190 ${y}" fill="none" stroke="${col}" stroke-width="14"/>`).join('')+`</g></g>`+circ(54,`url(#bp${u})`,3.5)+`<circle cx="${CX}" cy="${CY}" r="48" fill="none" stroke="${b}" stroke-width="3"/>`;
 return '';
}
function cosmosSvg(s,u,small){
 let o='';
 if(s.cosmos==='eclipse'&&!s.cycle&&!s.prism&&!s.runes)o+=`<g class="spin" style="transform-origin:${CX}px ${CY}px"><path d="${starP(28,86,64)}" fill="#EAF0FF" ${st(2.2)}/></g>`;
 o+=circ(68,`url(#${s.final?'sun':s.runes>1?'ast':s.cosmos==='stars'?'cos':'gal'}${u})`,3.5)+`<circle cx="${CX}" cy="${CY}" r="63" fill="none" stroke="#9B8CFF" stroke-width="2" opacity=".7"/>`;
 if(!s.final&&(s.cosmos==='galaxy'||s.cosmos==='eclipse')){o+=`<g class="spin" style="transform-origin:${CX}px ${CY}px;animation-duration:40s">`+[0,180].map(r=>`<path d="M80 74C78 44 118 38 130 64C138 86 116 112 90 106" fill="none" stroke="#FF8FE0" stroke-width="9" opacity=".75" stroke-linecap="round" transform="rotate(${r} 80 74)"/><path d="M80 74C78 44 118 38 130 64" fill="none" stroke="#BFD4FF" stroke-width="3.5" stroke-linecap="round" transform="rotate(${r} 80 74)"/>`).join('')+`</g>`}
 const stars=[[36,44],[50,26],[118,30],[134,60],[30,96],[48,116],[112,116],[130,96],[72,132],[96,16]];
 o+=stars.map(([x,y],i)=>`<circle class="${i%3?'':'tw'}" style="animation-delay:${(i*.3).toFixed(1)}s" cx="${x}" cy="${y}" r="${i%3?1.6:2.6}" fill="${W}"/>`).join('');
 // constellation spelling W
 const Wp=[[58,20],[66,36],[74,26],[82,36],[90,20]];
 if(s.final)return o;
 if(!small)o+=`<path d="M${Wp.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#BFD4FF" stroke-width="1.4" opacity=".9"/>`;
 o+=Wp.map(([x,y])=>star4(x,y,small?4:3.4,W,'',0)).join('');
 return o;
}
function wingsSvg(kind,u,cls=''){
 const big={eternal:1.3,white:1.05,plasma:1.05,aurora:1.1,nebula:1.05,seraph:.82,phoenix:1.15}[kind];
 const blade='M0 0C-7 -10 -9 -32 0 -48C9 -32 7 -10 0 0Z';
 const one=(sx,sy,angs)=>angs.map((a,i)=>`<path d="${blade}" fill="url(#wg${u})" ${st(2.4)} transform="translate(${sx} ${sy}) rotate(${a}) scale(${n1(big*(1-i*.07))})"/>`).join('');
 const side=(sgn)=>{const sx=80+sgn*20,sets=kind==='seraph'?[[56,[14,34,54]],[70,[70,90,110]],[84,[126,146,166]]]:kind==='phoenix'||kind==='eternal'?[[66,[24,46,68,90,112]]]:[[66,[40,66,92]]];
  const body=sets.map(([sy,angs])=>one(sx,sy,angs.map(a=>sgn*a))).join('');
  return `<g class="${sgn>0?'flapR':'flapL'}" style="transform-origin:${sx}px 68px">${body}</g>`};
 return `<g class="${cls}" style="transform-origin:80px 70px">${side(-1)}${side(1)}</g>`;
}
const WC={white:['#C8D2E6','#FFFFFF','#FFFFFF'],plasma:['#7A1BFF','#FF2FD0','#3FF2FF'],aurora:['#0F8A6A','#3FF2A8','#C8FFE8'],nebula:['#2A3FDB','#9B5CFF','#FF7AD9'],seraph:['#FFD84A','#FFFFFF','#FFF6C2'],phoenix:['#7A0A1A','#E8401C','#FFD23F'],eternal:['#FF8A1A','#FFE27A','#FFFFFF']};
function laurelSvg(){let o='';for(let a=150,i=0;a<=390;a+=14,i++){const r=i%2?65:59,[x,y]=P(a,r);o+=`<ellipse cx="${x}" cy="${y}" rx="7.5" ry="3.6" fill="#F2C14A" ${st(1.8)} transform="rotate(${n1(a+90+(i%2?-35:35))} ${x} ${y})"/>`}
 return `<path d="M${P(150,62).join(' ')}A62 62 0 1 1 ${P(30,62).join(' ')}" fill="none" stroke="#8A5A00" stroke-width="2.4"/>`+o}
function frameSvg(){let o=`<circle cx="${CX}" cy="${CY}" r="62" fill="none" stroke="${I}" stroke-width="10"/><circle cx="${CX}" cy="${CY}" r="62" fill="none" stroke="#FFD84A" stroke-width="5.5"/>`;
 for(let i=0;i<8;i++){const [x,y]=P(i*45+22.5,62);o+=circ(4,'#E0284F',1.8,x,y)}return o}
function orbitSvg(small){const L='WORDS';let o='';for(let i=0;i<5;i++){const [x,y]=P([-150,-90,-30,25,175][i],72);o+=`<text x="${x}" y="${n1(y+5)}" text-anchor="middle" font-size="${small?16:14}" style="${F}" fill="${Y}" stroke="${I}" stroke-width="3" paint-order="stroke">${L[i]}</text>`}
 return `<g class="spin" style="transform-origin:${CX}px ${CY}px;animation-duration:18s">${o}</g>`}
function runesSvg(n,small){
 const rc=n>1?'#7CF6FF':'#FFD84A';
 let o=`<circle cx="${CX}" cy="${CY}" r="62" fill="none" stroke="${I}" stroke-width="7"/><circle cx="${CX}" cy="${CY}" r="62" fill="none" stroke="${rc}" stroke-width="3.2"/><circle cx="${CX}" cy="${CY}" r="49" fill="none" stroke="${I}" stroke-width="6"/><circle cx="${CX}" cy="${CY}" r="49" fill="none" stroke="${rc}" stroke-width="2.6"/>`;
 if(!small)for(let i=0;i<12;i++){const a=i*30,[x,y]=P(a,55.5),g=['M-3 -4V4M-3 -1L3 -4','M-3 4V-4L3 0L-3 2','M0 -4V4M-3 -2L3 2','M-3 -4L3 4M3 -4L-3 4','M-3 4L0 -4L3 4','M-3 -4H3L-3 4H3'][i%6];o+=`<path d="${g}" transform="translate(${x} ${y}) rotate(${a+90})" fill="none" stroke="${rc}" stroke-width="2" stroke-linecap="round"/>`}
 else for(let i=0;i<6;i++){const [x,y]=P(i*60,55.5);o+=circ(2.8,rc,0,x,y)}
 const tri=(r)=>{const p=[0,1,2].map(i=>P(r+i*120,49));return `M${p.map(q=>q.join(' ')).join('L')}Z`};
 let out=`<g class="spin" style="transform-origin:${CX}px ${CY}px;animation-duration:36s">${o}<path d="${tri(-90)} ${tri(90)}" fill="none" stroke="${rc}" stroke-width="2.2"/></g>`;
 return out;
}
function prismSvg(n){
 let o='';const k=n>1?12:6;
 for(let i=0;i<k;i++){const a0=n>1?i*30:192+i*28,a1=a0+(n>1?18:20),[x0,y0]=P(a0,92),[x1,y1]=P(a1,92);o+=`<path d="M${CX} ${CY}L${x0} ${y0}L${x1} ${y1}Z" fill="${RB[i%6]}" ${st(2)}/>`}
 return n>1?`<g class="spin" style="transform-origin:${CX}px ${CY}px;animation-duration:20s">${o}</g>`:o;
}
function cycleSvg(){return ['#FF5C8A','#3FB8FF','#FFD23F'].map((c,i)=>rays(18,79,c,'',0).replace('class=""',`class="cyc" style="animation-delay:${i*1.5}s;opacity:${i?0:1}"`).replace(/style="transform-origin[^"]*"/,'')).join('')}
function wellSvg(kind,m,u){
 const x=40;
 if(kind==='brazier'){const T='M-8 0C-12 -9 -7 -15 -2 -25C-1 -17 3 -16 5 -21C10 -13 11 -5 8 0Z';
  return [-10,0,10].map((dx,i)=>`<g transform="translate(${x+dx} 120)"><path class="flick" style="animation-delay:${i*.15}s" d="${T}" fill="${m.b}" ${st(2)}/></g>`).join('')+
  `<path d="M18 118H62L56 136H24Z" fill="url(#gd${u})" ${st(3)}/><path d="M30 136L26 148M50 136L54 148M22 148H58" ${st(3)}/>`}
 if(kind==='cauldron')return `<path d="M20 120H60C62 132 56 146 40 146C24 146 18 132 20 120Z" fill="#2A2650" ${st(3)}/><ellipse cx="40" cy="120" rx="21" ry="5" fill="#5BE84A" ${st(2.5)}/>`+
  [0,1].map(i=>`<circle class="rise" style="animation-delay:${i*1.1}s" cx="${34+i*12}" cy="116" r="3" fill="#B8FF6B" ${st(1.4)}/>`).join('')+`<path d="M24 146L20 150M56 146L60 150" ${st(3)}/>`;
 const gold=kind==='goldwell';
 return `<path d="M24 122C20 130 20 140 26 146H54C60 140 60 130 56 122Z" fill="${gold?`url(#gd${u})`:'#8FB8FF'}" ${st(3)}/><path d="M27 130C27 136 28 140 31 143" stroke="${W}" stroke-width="2.4" stroke-linecap="round" opacity=".8" fill="none"/>
 <rect x="29" y="114" width="22" height="8" rx="2" fill="${gold?'#E0284F':I}" ${st(2.5)}/><ellipse cx="40" cy="114" rx="11" ry="3" fill="#0B1440" ${st(2)}/>${gold?circ(4,'#2F7BFF',1.6,40,135):''}`;
}
function buddySvg(kind,pos){
 let o='';
 if(kind==='sprite')o=`<path d="M0 -14C8 -4 12 2 12 7C12 14 6 18 0 18C-6 18 -12 14 -12 7C-12 2 -8 -4 0 -14Z" fill="#2A3FDB" ${st(2.6)}/><ellipse cx="-4.5" cy="5" rx="3.4" ry="4" fill="${W}" ${st(1.4)}/><ellipse cx="4.5" cy="5" rx="3.4" ry="4" fill="${W}" ${st(1.4)}/><circle cx="-4" cy="6" r="1.8" fill="${I}"/><circle cx="5" cy="6" r="1.8" fill="${I}"/><path d="M-3 12Q0 14.5 3 12" fill="none" ${st(1.6)}/><circle cx="-6" cy="-3" r="1.8" fill="${W}" opacity=".8"/>`;
 if(kind==='owl')o=`<path d="M-13 -12L-8 -6L8 -6L13 -12L12 12L0 18L-12 12Z" fill="${W}" ${st(2.6)}/><path d="M-12 12L0 4L12 12M0 4V18" fill="none" stroke="#B5BFD0" stroke-width="1.6"/><circle cx="-5" cy="-1" r="4.6" fill="${Y}" ${st(1.5)}/><circle cx="5" cy="-1" r="4.6" fill="${Y}" ${st(1.5)}/><circle cx="-5" cy="-1" r="2" fill="${I}"/><circle cx="5" cy="-1" r="2" fill="${I}"/><path d="M-2 4L0 8L2 4Z" fill="#FF8A1A" ${st(1.2)}/>`;
 if(kind==='dragon')o=`<path d="M10 10C18 8 20 0 16 -4" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M10 10C18 8 20 0 16 -4" fill="none" stroke="#2FB36B" stroke-width="2.6" stroke-linecap="round"/><path d="M4 -2L16 -14L14 2Z" fill="#9B5CFF" ${st(2)}/><ellipse cx="0" cy="8" rx="11" ry="10" fill="#2FB36B" ${st(2.6)}/><circle cx="-2" cy="-6" r="9" fill="#2FB36B" ${st(2.6)}/><path d="M-8 -13L-10 -20L-5 -14M2 -14L3 -21L6 -13" fill="#FFD23F" ${st(1.6)}/><circle cx="-5" cy="-6" r="2.6" fill="${W}" ${st(1.2)}/><circle cx="1.5" cy="-6" r="2.6" fill="${W}" ${st(1.2)}/><circle cx="-4.6" cy="-5.6" r="1.2" fill="${I}"/><circle cx="1.9" cy="-5.6" r="1.2" fill="${I}"/><ellipse cx="0" cy="11" rx="6" ry="5" fill="#BFF5D6"/>`;
 return `<g transform="translate(${pos})"><g class="bob">${o}</g></g>`;
}
function weatherSvg(kind,m,small){
 const pts=small?[[30,0],[70,1.3],[128,.7]]:[[30,0],[62,1.3],[96,2.6],[128,.7],[112,3.3]];
 return pts.map(([x,d],i)=>{let e;const y=20+(i%3)*8;
  if(kind==='petals')e=`<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#FF7EB6" ${st(2)} transform="rotate(30 ${x} ${y})"/><path d="M${x-4} ${y-1}L${x+4} ${y+2}" stroke="#FFC2DC" stroke-width="1.6"/>`;
  else if(kind==='letters')e=`<text x="${x}" y="${y}" font-size="15" text-anchor="middle" style="${F}" fill="${W}" stroke="${I}" stroke-width="3" paint-order="stroke">${'AEIOU'[i]}</text>`;
  else if(kind==='motes')e=`<circle cx="${x}" cy="${y}" r="4.4" fill="#FFD23F" ${st(1.6)}/>`;
  else if(kind==='stars')e=star4(x,y,10,'#FFE27A','',0);
  else if(kind==='rain')e=`<path d="M${x} ${y}l-3 9" stroke="#9EC8FF" stroke-width="2.4" stroke-linecap="round"/>`;
  else if(kind==='sparks')e=`<path d="M${x} ${y}l3 4l-3 1l3 5" fill="none" stroke="${m.k||Y}" stroke-width="2" stroke-linecap="round"/>`;
  else if(kind==='comets')e=`<path d="M${x} ${y}l14 -8" stroke="#BFD4FF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><circle cx="${x}" cy="${y}" r="2.6" fill="${W}" ${st(1.2)}/>`;
  else if(kind==='embers')return `<circle class="rise" style="animation-delay:${d}s" cx="${x}" cy="${120-(i%3)*14}" r="${2+(i%2)}" fill="${i%2?m.k||Y:m.b||R}"/>`;
  return `<g class="fall" style="animation-delay:${d}s">${e}</g>`}).join('');
}
function arcsSvg(m,calm){const c=m.k||Y;return (calm?['M30 40L22 30L30 26L20 14','M130 108L140 116L132 122L144 132']:['M64 66L46 58L40 74L22 62L8 70','M96 86L114 78L116 96L134 88L152 100','M70 98L60 112L72 116L62 132']).map((d,i)=>`<g class="flash" style="animation-delay:${i*.45}s"><path d="${d}" fill="none" stroke="${I}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${W}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></g>`).join('')}
function cloudsSvg(){const c=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-18 6C-26 6 -26 -6 -17 -6C-16 -14 -4 -16 0 -9C4 -16 18 -14 17 -4C26 -4 26 6 17 6Z" fill="#B8B4DA" ${st(2.6)}/>`;return c(30,24,1.7)+c(118,16,1.5)+c(140,58,1.1)}

let UID=0;
export function badge(L,small=false){
 const s=STATE[L],u=++UID,D=[];
 const m=s.k==='quill'?MAT[s.mat]:{a:'#FFF1B0',b:Y,c:I};
 D.push(lg('gd'+u,GOLD,0,0,1,1));
 if(m.t==='metal'||m.t==='irid')D.push(lg('rm'+u,m.g,0,0,1,1));else D.push(lg('rm'+u,[m.a||W,m.b||Y,m.a||W,m.b||Y],0,0,1,1));
 D.push(rg('bp'+u,[m.b||Y,m.c||I,m.c||I],.5,.5,.6));
 D.push(lg('rbw'+u,RB,0,0,1,1));
 D.push(lg('acc'+u,['#FFFFFF','#C8A8FF','#8A5CFF','#FF7AD9','#FFFFFF']));
 D.push(rg('cos'+u,['#3B2A8C','#1A1650','#0A0820'],.5,.4,.7));D.push(rg('sun'+u,['#FFF6C2','#FF9A1A','#3B1A6E','#0E0824','#0E0824'],.5,.47,.62));D.push(rg('gal'+u,['#FFB8EC','#C04FE8','#3A1A80'],.5,.5,.6));D.push(rg('ast'+u,['#7CF6FF','#1F6E8A','#0A1E3A'],.5,.5,.6));
 if(s.wings||s.final)D.push(lg('wg'+u,WC[s.final?'eternal':s.wings],0,1,0,0));
 let back='',front='',over='';
 if(s.final)back+=`<g class="spin" style="transform-origin:${CX}px ${CY}px;animation-duration:50s"><path d="${starP(12,96,66)}" fill="url(#gd${u})" ${st(3)}/></g>`;
 if(s.cycle)back+=cycleSvg();
 if(s.cosmos)back+=cosmosSvg(s,u,small);else{const b=bgSvg(s,m,u,small);const i=b.indexOf('<g data-front="1">');if(i>=0){back+=b.slice(0,i);front+=b.slice(i)}else back+=b}
  if(s.prism)back+=prismSvg(s.prism);
 if(s.laurel)back+=laurelSvg();
 if(s.frame)back+=frameSvg();
 if(s.clouds)back+=cloudsSvg();
 const fly=!!s.wings,ay=s.base?67:s.twin?70:80;
 let q='';
 if(s.k==='quill'){
  const qs=s.shape==='goose'?.84:s.twin?.88:s.wings?.94:1;
  q+=`<g transform="translate(80 ${ay}) scale(${qs}) rotate(40)">${featherSvg(s,m,u+'a',D,small)}</g>`;
  if(s.twin){const m2=s.twin2?MAT[s.twin2]:m,s2=s.twin2?Object.assign({},s,{shape:MAT[s.twin2].t==='fire'?'flame':s.shape}):s;q=`<g transform="translate(80 ${ay}) scale(${qs}) rotate(-40)">${featherSvg(s2,m2,u+'b',D,small)}</g>`+q}
 }else q=`<g transform="translate(80 ${ay}) rotate(40)">${pencilSvg(s)}</g>`;
 let wing='';
 if(s.final)wing=`<g class="fwing" style="transform-origin:80px 70px">${wingsSvg('eternal',u)}</g>`;
 else if(s.wings)wing=wingsSvg(s.wings,u);
 let body=(s.runes?runesSvg(s.runes,small):'')+wing+q;
 if(fly)body=`<g class="float">${body}</g>`;
 let mid='';
 if(s.base)mid+=`<g transform="translate(40 132) scale(1.12) translate(-40 -132)">${wellSvg(s.base,m,u)}</g>`;
 const word=s.final?'1000':L>=36?WORDS[L-36]:null;
 if(s.twin||s.final){const [bf,bt]=s.final?['#1A1650','#FFD84A']:BAN[s.banner]||[W,I];
  mid+=`<path d="M10 128L24 124L20 136L24 148L10 144L16 136Z" fill="${m.b||Y}" ${st(2.4)}/><path d="M150 128L136 124L140 136L136 148L150 144L144 136Z" fill="${m.b||Y}" ${st(2.4)}/><path d="M22 121Q80 113 138 121L138 143Q80 135 22 143Z" fill="${bf}" ${st(2.8)}/>`;
  if(!small||s.final){const cx=s.buddy&&!s.final?89:80,room=s.buddy&&!s.final?90:106,fs=n1(Math.min(s.final?27:20,room/(word.length*.6)));
   mid+=word.split('').map((ch,i,arr)=>`<text class="${s.final?'fdig':''}" style="${F};animation-delay:${s.final?i*.4:0}s" x="${n1(cx+(i-(arr.length-1)/2)*fs*.6)}" y="${n1(130+fs*.36)}" text-anchor="middle" font-size="${fs}" fill="${bt}" ${s.final?`stroke="${I}" stroke-width="3" paint-order="stroke"`:''}>${ch}</text>`).join('')}}
 else if(word){if(small)mid+=`<path d="M70 144c6 -8 10 -8 14 0s8 8 14 0s8 -8 14 0s8 8 14 0" fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round"/><path d="M70 144c6 -8 10 -8 14 0s8 8 14 0s8 -8 14 0s8 8 14 0" fill="none" stroke="${m.b||Y}" stroke-width="3" stroke-linecap="round"/>`;
  else{const fs=n1(Math.min(25,84/(word.length*.6)));mid+=`<g transform="translate(106 150) skewX(-12)">`+word.split('').map((ch,i,arr)=>`<text class="write" style="${F};animation-delay:${(i*.3).toFixed(1)}s" x="${n1((i-(arr.length-1)/2)*fs*.6)}" y="0" text-anchor="middle" font-size="${fs}" fill="${m.b||Y}" stroke="${I}" stroke-width="3.4" paint-order="stroke">${ch}</text>`).join('')+`</g>`}}
 if(s.buddy)mid+=buddySvg(s.buddy,s.twin?'25 108) scale(1.05':'34 116) scale(1.2');
 if(s.orbit&&!small)over+=orbitSvg(small);
 if(s.fx){const k=m.k||Y;over+=[[26,34,14,0],[138,52,12,.6],[122,104,12,1.2],[56,16,10,.9],[20,90,10,.3]].map(([x,y,z,d])=>star4(x,y,z,k,'tw',d)).join('')}
 if(s.nfx&&!s.twin){const nx=s.base?40:39,ny=s.base?112:127;
  if(s.nfx==='drip')over+=[[76,104],[104,78]].map(([x,y],i)=>`<g class="drip" style="animation-delay:${i*.7}s"><path d="M${x} ${y-10}c6 7 9 11 9 16a9 9 0 0 1 -18 0c0 -5 3 -9 9 -16Z" fill="#2F7BFF" ${st(2.4)}/><circle cx="${x-3}" cy="${y+5}" r="2.4" fill="${W}"/></g>`).join('');
  if(s.nfx==='embers')over+=[[58,98],[84,76],[106,52],[126,84],[44,64]].map(([x,y],i)=>`<circle class="rise" style="animation-delay:${i*.5}s" cx="${x}" cy="${y}" r="${i%2?5:6}" fill="${i%2?'#FFF1A0':m.k||'#FF6A1A'}" ${st(2)}/>`).join('')}
  if(s.arcs)over+=arcsSvg(m,s.arcs===2);
 if(s.weather)over+=weatherSvg(s.weather,m,small);
 if(s.planet)over+=`<g transform="translate(26 24) scale(1.55)"><circle r="10" fill="#FF9E5C" ${st(2.6)}/><path d="M-6 -3Q0 -5 6 -2" stroke="#C2561E" stroke-width="2" fill="none"/><ellipse rx="18" ry="5" fill="none" stroke="${I}" stroke-width="5" transform="rotate(-20)"/><ellipse rx="18" ry="5" fill="none" stroke="#FFE08A" stroke-width="2.4" transform="rotate(-20)"/><path d="M-10 0A10 10 0 0 0 10 0" fill="#FF9E5C" transform="rotate(-20)"/></g>`+(small?'':`<g class="shoot"><path d="M140 14l12 -7" stroke="${W}" stroke-width="2" stroke-linecap="round"/>${circ(2.2,W,1.2,140,14)}</g>`);
 if(s.crown)over+=crown(80,s.final?2:4,s.final?22:17,u);
 if(s.final)over=`<circle class="fring" cx="80" cy="74" r="50" fill="none" stroke="#FFF1A0" stroke-width="6" opacity="0"/>`+over;
 return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Level ${L}"><defs>${D.join('')}</defs>${back}${body}${front}${mid}${over}</svg>`;
}

// L 0 draws the muted level-1 empty state
export const quillHtml=(L,small=false)=>`<div class="qb${small?' sm':''}${L?'':' mute'}" aria-hidden="true">${badge(Math.max(1,L),small)}</div>`;
export const unlockHtml=(from,L)=>`<div class="qb unlock" aria-hidden="true"><div class="qlay prev${from?'':' mute'}">${badge(Math.max(1,from))}</div><svg class="burst" viewBox="0 0 160 160">${rays(20,90,'#FFD23F','',0).replace(/style="[^"]*"/,'')}<circle cx="80" cy="74" r="30" fill="#fff"/></svg><div class="qlay now">${badge(L)}</div></div>`;
let io;
export function pauseOffscreen(root){if(io)io.disconnect();if(!globalThis.IntersectionObserver)return;io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{rootMargin:'100px'});root.querySelectorAll('.qb').forEach(el=>{el.classList.add('off');io.observe(el)})}
export function streakChip(state, today, newInSheet = false) {
  const n = streak(state, today), q = shownLevel(state, n), title = titleName(titleAt(state.xp)), lines = titleLines(title);
  return `<button class="btn streak${lines.some(l => l.length > 10) ? ' long' : ''}" data-act="quill" aria-label="Streak quill${n ? ', ' + n + '-day streak' : ', no streak'}. ${esc(title)}${newInSheet ? ', something new' : ''}">${quillHtml(n ? q : 0, true)}<span><b>${n ? n + (n === 1 ? ' day' : ' days') : 'No streak'}</b><span class="qtitle">${lines.map(esc).join('<br>')}</span></span>${newInSheet ? '<i class="newdot"></i>' : ''}</button>`;
}
const week = (state, today) => `<div style="display:flex;justify-content:space-between">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => {
  const d = today - weekday(today) + i, done = !!(state.days[d] && state.days[d].sessions), now = d === today;
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="font-size:12px;line-height:14px;font-weight:700" class="muted">${l}</div>
    <div role="img" aria-label="${done ? 'Done' : now ? 'Today, not done yet' : d < today ? 'Missed' : 'Coming up'}" style="width:36px;height:36px;border:2px ${now && !done ? 'dashed' : 'solid'} var(--ink);border-radius:14px;background:${done ? 'var(--blue)' : 'transparent'};color:var(--paper);display:flex;align-items:center;justify-content:center">${done ? ic('check', 18) : ''}</div></div>`;
}).join('')}</div>`;
function titleProgress(xp) {
  const n = titleAt(xp), top = n >= TITLES, lo = need(n), hi = top ? lo : need(n + 1), small = 'font-size:13px;line-height:17px;font-weight:600';
  return `<div style="display:flex;flex-direction:column;gap:6px">
      <div class="between" style="font-size:15px;line-height:20px;font-weight:800">${top ? '<span>Top title</span>' : `<span style="flex-shrink:0">Next title</span><span style="min-width:0;overflow-wrap:anywhere;text-align:right">${esc(titleSoft(titleName(n + 1)))}</span>`}</div>
      ${bar(top ? 100 : (xp - lo) / (hi - lo) * 100)}
      <div class="between muted" style="${small}"><span>Title ${n} of ${TITLES}</span><span>${top ? fmt(xp) + ' XP' : fmt(hi - xp) + ' XP to go'}</span></div></div>`;
}
export const quillSheet = (state, today, villageRows = '', n = streak(state, today), q = shownLevel(state, n), title = titleSoft(titleName(titleAt(state.xp)))) => `<div class="qwrap" data-act="qclose"><div class="sheet" role="dialog" aria-modal="true" aria-label="Your title and streak">
    <h1 style="font-size:${fit(title.split(/[ \u00AD-]/).sort((a, b) => b.length - a.length)[0], 26, 280)}px;line-height:1.2;font-weight:800;text-align:center;overflow-wrap:anywhere">${esc(title)}</h1>
    <div class="qbox" style="width:min(200px,54vw,23vh);align-self:center">${quillHtml(q)}</div>
    ${titleProgress(state.xp)}
    <div style="display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center">
      <div style="font-size:24px;line-height:30px;font-weight:800">${q ? esc(quillName(q)) : 'No streak yet'}</div>
      <div class="lbl s">Level ${q} of 100</div>
      <div class="muted" style="font-size:15px;line-height:20px;font-weight:600">${esc(nextText(q, n))}</div>
      ${state.quillBest > q ? `<div class="muted" style="font-size:13px;line-height:18px;font-weight:600">Best: Level ${state.quillBest}</div>` : ''}</div>
    ${week(state, today)}
    ${villageRows}
    <div class="pb4"><button class="btn big" data-act="qclose">Close</button></div></div></div>`;
