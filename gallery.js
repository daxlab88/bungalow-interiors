const rooms = [
 ['02a','Dining room','A marble dining table beneath bronze rings beside the terrace'],
 ['01a','Private cinema','A projection screen and warm velvet seating'],
 ['01b','Mahjong lounge','Green felt table and a bronze-lit glass cabinet'],
 ['03a','Kitchen','A marble breakfast table and six stools in the open kitchen'],
 ['12e','Guest corridor','Passage beside the dining area and staircase'],
 ['08a','Guest bedroom 1','A warm taupe bed with bronze sconces and a fitted wardrobe','bed'],
 ['08b','Guest bedroom 2','A guest bedroom with an adjoining bathroom door','bed'],
 ['08c','Guest bedroom 3','Linen bedding with terracotta accents and a wall of taupe panels','bed'],
 ['09a','Ground-floor suite','A pale oak headboard wall beside a round vanity mirror','bed'],
 ['12b','Twin bedroom','Two ivory single beds with a shared nightstand','bed'],
 ['12a','Home gym','A treadmill and workout bench opposite a mirrored weights wall'],
 ['10a','Guest bathroom','Walk-in shower and a small floating vanity between guest rooms','bath'],
 ['10b','Gym bathroom','A brass rain shower behind clear glass','bath'],
 ['10c','Step-free bathroom','Level shower area with dark grab rails and a partial glass screen','bath'],
 ['10h','Powder room 1','Oval backlit mirror over a small floating vanity','bath'],
 ['10i','Powder room 2','Softly lit stone niche in a compact powder room','bath'],
 ['12c','Laundry','Side-by-side laundry machines and a stone folding counter'],
 ['12d','Linen store','Built-in storage with open walnut niches'],
 ['12f','Back hall','A view from the back hall toward the open kitchen'],
 ['11a','Family lounge','Facing sofas beside the stair landing with a rust loveseat'],
 ['05a','Suite 2 · Bedroom','An arched makeup mirror beside the upholstered bed, with a separate desk on the right','bed'],
 ['05c','Suite 2 · Makeup table','An illuminated makeup mirror and ivory stool beside the bathroom door','vanity'],
 ['05b','Suite 2 · Wardrobe','A narrow dresser flanked by illuminated glass wardrobes'],
 ['10e','Suite 2 · Bathroom','A curved vanity and glass shower in warm travertine','bath'],
 ['04a','Suite 1 · Bedroom','A curtained sleeping bay beyond the two-person study','bed'],
 ['04d','Suite 1 · Makeup table','A floating makeup table with a bronze arched mirror opposite the curtained bed','vanity'],
 ['04b','Suite 1 · Study','Matching oak desks and bronze lamps under an abstract print'],
 ['04c','Suite 1 · Wardrobe','Two rows of glass-fronted wardrobes framing a mirror'],
 ['10d','Suite 1 · Bathroom','A shower beside a wall-hung WC and stone-topped vanity','bath'],
 ['06a','Suite 3 · Bedroom','An upholstered bed with a sofa corner and writing desk','bed'],
 ['06c','Suite 3 · Makeup table','Two shallow makeup drawers and a marble top opposite the foot of the bed','vanity'],
 ['06b','Suite 3 · Dressing room','An open passage between wardrobes to the bathroom'],
 ['10f','Suite 3 · Bathroom','A long stone vanity with a warm illuminated mirror','bath'],
 ['07a','Bedroom 4','A reading nook with two rust chairs and an upholstered bed','bed'],
 ['10g','Bedroom 4 · Bathroom','Clear glass shower opposite a floating vanity','bath']
].map(([id,name,alt,kind],i)=>({id,name,alt,kind,level:i<19?'ground':'first',floor:i<19?'Ground floor':'First floor'}))
const $=id=>document.getElementById(id), dialog=$('viewer')
const highlights=['02a','05a','01a','11a','03a'].map(id=>rooms.find(r=>r.id===id))
let feature=0, shown=rooms, selected, filter='all', lastHash='', timer
const pad=n=>String(n).padStart(2,'0')
const source=r=>'images/'+r.id+'.webp'+(r.id==='05a'?'?v=35':'')
function moveFeature(step) {
 feature=(feature+step+highlights.length)%highlights.length
 const room=highlights[feature]
 $('hero-photo').src=source(room)
 $('hero-photo').alt=room.alt
 $('hero-photo').style.setProperty('--mobile',['49%','63%','50%','50%','52%'][feature])
 $('feature').textContent=room.name
 $('level').textContent=room.floor
 $('counter').textContent=pad(feature+1)
 $('progress').style.width=(feature+1)*20+'%'
}
function draw(value) {
 filter=value
 shown=rooms.filter(r=>filter==='all'||r.level===filter||r.kind===filter||(filter==='bed'&&r.kind==='vanity'))
 if(value==='vanity')shown.sort((a,b)=>a.id.localeCompare(b.id))
 $('count').textContent=shown.length
 for(const b of $('filters').children)b.setAttribute('aria-pressed',b.dataset.filter===filter)
 $('grid').replaceChildren(...shown.map(room=>{
  const b=document.createElement('button')
  b.className='card'
  b.innerHTML='<span class="picture"><img loading="lazy" decoding="async" src="images/'+room.id+'-sm.webp'+(room.id==='05a'?'?v=35':'')+'" alt="'+room.alt+'"><svg aria-hidden="true"><use href="#expand"/></svg></span><span class="info">'+room.name+'<small>'+room.floor+'</small></span>'
  b.onclick=()=>openRoom(room)
  return b
 }))
}
function display(room) {
 selected=room
 $('photo').src=source(room)
 $('photo').alt=room.alt
 $('roomName').textContent=room.name
 $('floor').textContent=room.floor
 $('index').textContent=pad(shown.indexOf(room)+1)+' / '+pad(shown.length)
 $('viewNotice').textContent=''
 if(!dialog.open)dialog.showModal()
}
function openRoom(room){
 if(!shown.includes(room))draw('all')
 lastHash=location.hash
 history.pushState({view:true},'','#view-'+room.id)
 display(room)
}
function move(step){
 const room=shown[(shown.indexOf(selected)+step+shown.length)%shown.length]
 history.replaceState(history.state,'','#view-'+room.id)
 display(room)
}
function sync(){
 if(location.hash==='#makeup-tables'){
  if(dialog.open)dialog.close()
  if(filter!=='vanity')draw('vanity')
  $('gallery').scrollIntoView({behavior:'instant'})
  return
 }
 const room=rooms.find(r=>location.hash==='#view-'+r.id)
 if(room){
  if(!shown.includes(room))draw('all')
  display(room)
 }else if(dialog.open)dialog.close()
}
function closeRoom(){
 if(history.state?.view)history.back()
 else{history.replaceState(null,'',location.pathname+location.search+lastHash);dialog.close()}
}
async function share(room){
 const url=location.href.split('#')[0]+(room?'#view-'+room.id:'')
 const title=room?room.name+' — Bungalow Interiors':document.title
 if(navigator.share){
  try{await navigator.share({title,url});return}catch(error){if(error.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(url)
  const notice=$(room?'viewNotice':'notice')
  clearTimeout(timer)
  $('notice').textContent=$('viewNotice').textContent=''
  notice.textContent='Link copied'
  timer=setTimeout(()=>notice.textContent='',2200)
 }catch{window.prompt('Copy this link',url)}
}
function swipe(node,moveBy){
 let start
 node.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true})
 node.addEventListener('touchend',e=>{
  if(!start)return
  const p=e.changedTouches[0],dx=p.clientX-start.clientX,dy=p.clientY-start.clientY
  if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4 && window.visualViewport?.scale===1)moveBy(dx<0?1:-1)
  start=null
 },{passive:true})
}
$('cover').onclick=$('caption').onclick=()=>openRoom(highlights[feature])
$('back').onclick=()=>moveFeature(-1)
$('forward').onclick=()=>moveFeature(1)
$('next').onclick=()=>move(1)
$('prev').onclick=()=>move(-1)
$('close').onclick=closeRoom
$('shareSite').onclick=()=>share(null)
$('shareView').onclick=()=>share(selected)
for(const b of $('filters').children)b.onclick=()=>{
 draw(b.dataset.filter)
 if(filter==='vanity'||location.hash==='#makeup-tables')history.replaceState(null,'',filter==='vanity'?'#makeup-tables':'#gallery')
}
dialog.addEventListener('cancel',e=>{e.preventDefault();closeRoom()})
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(!dialog.open&&window.scrollY>$('top').offsetHeight/2)return
 const go=dialog.open?move:moveFeature
 if(e.key==='ArrowLeft')go(-1)
 if(e.key==='ArrowRight')go(1)
})
window.addEventListener('hashchange',sync)
swipe($('cover'),moveFeature)
swipe($('stage'),move)
draw('all')
sync()
