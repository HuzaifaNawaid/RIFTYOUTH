'use strict';
// RIFTYOUTH demo catalogue. Prices in PKR. All assets are stored locally.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const money = n => 'Rs. ' + n.toLocaleString('en-US');
const catalogue = [
  ['Thorn graphic tee','Tees','Vintage black',3290,'A wide, drop-shoulder tee with a silver thorn print on washed charcoal. The long sleeves fall just above the elbow.'],
  ['Redline racer jacket','Jackets','Racing red',9490,'A boxy zip jacket with a short stand collar, cream racing stripes and black sleeve panels. Cut to sit at the hip.'],
  ['Drift baggy jeans','Bottoms','Ash grey',5690,'Faded grey denim with a relaxed waist and a wide, straight leg that stacks at the ankle.'],
  ['Static hoodie','Hoodies','Washed black',5990,'A roomy pullover with a deep hood, kangaroo pocket and jagged white RIFTYOUTH lettering.'],
  ['07 mesh jersey','Tees','Bone white',3890,'An oversized football jersey with a faded number print, striped sleeves and a loose mesh body.'],
  ['Sector cargo pants','Bottoms','Coal black',5890,'A loose parachute cut with layered cargo pockets and an adjustable hem. Wear the cuffs open or cinched.'],
  ['Dusk zip hoodie','Hoodies','Oxblood',6290,'A full zip, split pockets and a small star on the chest. The faded red wash brings out the seams.'],
  ['Hawk graphic tee','Tees','Dust brown',3490,'A boxy, washed brown tee with a vintage hawk print. The wide shoulders give it an easy drape.'],
  ['Ashline mechanic jacket','Jackets','Washed charcoal',8990,'A cropped charcoal canvas jacket with a point collar, faded oxblood elbow panels and silver zip pockets. The boxy hem sits at the hip.']
].map(([name,type,color,price,desc],id)=>({id,name,type,color,price,desc,img:'assets/item'+id+'.webp'}));
const categories = ['All','Tees','Hoodies','Jackets','Bottoms'];
const looks = [['Redline',1,2],['Night shift',4,5],['Distortion',0]];
const sizes = ['XS','S','M','L','XL'];
const loadList = key => {
  try {
    const list = JSON.parse(localStorage.getItem('ry-'+key));
    if (Array.isArray(list)) return list;
  } catch {}
  return [];
};
const validId = id => Number.isInteger(id) && !!catalogue[id];
let bag = loadList('bag').filter(x => x && validId(x.id) && sizes.includes(x.size) && Number.isInteger(x.qty) && x.qty>0);
const saved = new Set(loadList('saved').filter(validId));
function sync(){
  try {
    localStorage.setItem('ry-bag',JSON.stringify(bag));
    localStorage.setItem('ry-saved',JSON.stringify([...saved]));
  } catch {} // Restricted storage still allows a session-only bag.
  $('#saved-dot').hidden = !saved.size;
  $('#cart-count').textContent = bag.reduce((n,x)=>n+x.qty,0);
  $$('[data-save]').forEach(b=>b.setAttribute('aria-pressed', saved.has(+b.dataset.save)));
}

// Remove legacy controls if a cached HTML page is still open.
$('.hero .controls')?.remove();

// Automatic campaign transitions and scroll reveals.
const campaigns = [
  ['Off the','Grid','Shop the drop','All'],
  ['Night','Shift','Shop the jersey','Tees'],
  ['Pure','Static','Shop hoodies','Hoodies']
];
let active = 0;
let rotationTimer;
let introFinished = false;
function scheduleCampaign(){
  clearTimeout(rotationTimer);
  if(introFinished && !reduced.matches && !document.hidden && !$('#drawer').open){
    rotationTimer = setTimeout(()=>changeCampaign(1),3000);
  }
}
document.addEventListener('visibilitychange',scheduleCampaign);
$('#drawer').addEventListener('close',scheduleCampaign);
reduced.addEventListener('change',scheduleCampaign);
function finishIntro(){
  if(introFinished) return;
  introFinished=true;
  $('.closet')?.remove();
  scheduleCampaign();
}
const closet=$('.closet');
closet.addEventListener('animationend',e=>{if(e.animationName==='closetExit')finishIntro()});
if(reduced.matches || location.hash) finishIntro();
else setTimeout(finishIntro,2200);
function changeCampaign(step){
  scheduleCampaign();
  active = (active + step + campaigns.length) % campaigns.length;
  $$('.scene').forEach((image,i)=>{
    image.classList.toggle('current',i===active);
    image.setAttribute('aria-hidden',i!==active);
  });
  const [first,last,link,category] = campaigns[active];
  $('.headline h1').innerHTML = '<span>'+first+'</span>' + (active===0 ?
    '<img src="assets/grid-ink.png" alt="Grid">' : '<strong>'+last+'</strong>');
  $('.headline .cta').textContent = link;
  $('.headline .cta').dataset.filter = category;
}
const tape = ['RIFTYOUTH™','OFF THE GRID','DROP 001','KARACHI, PK','FW 26'].map(t=>'<span>'+icon('burst')+t+'</span>').join('');
$('.tape div').innerHTML = tape.repeat(6);
const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.remove('waiting');
      observer.unobserve(e.target);
    }
  });
},{rootMargin:'0px 0px 40px'}) : null;
function reveal(nodes){
  if(!observer || reduced.matches) return;
  nodes.forEach((el,i)=>{
    el.classList.add('waiting');
    el.style.setProperty('--delay',i%4*55+'ms');
    observer.observe(el);
  });
}
reveal($$('.reveal'));
let queued = false;
window.addEventListener('scroll',()=>{
  if(queued) return;
  queued=true;
  requestAnimationFrame(()=>{
    $('.stage').style.setProperty('--drift',reduced.matches?'0px':Math.min(scrollY*.14,130)+'px');
    queued=false;
  });
},{passive:true});

const links = categories.map(c=>`<a href="#shop" data-filter="${c}">${c==='All'?'Shop all':c}</a>`).join('');
$('#categories').innerHTML=links;
$('.filters').innerHTML=categories.map(c=>`<button data-filter="${c}">${c==='All'?'All items':c}</button>`).join('');
const saveButton = p=>`<button data-save="${p.id}" aria-pressed="${saved.has(p.id)}" class="save" aria-label="Save ${p.name}">${icon('heart')}</button>`;
function displayProducts(category='All'){
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===category));
  $$('.card').forEach(card=>observer?.unobserve(card));
  $('#products').innerHTML = catalogue.filter(p=>category==='All'||p.type===category).map(p=>`
    <article class="card reveal">
      <div class="photo">
        <button class="hang-item" data-item="${p.id}" aria-label="View ${p.name}">
          <span class="hanger" aria-hidden="true"><svg viewBox="0 0 170 60"><path d="M80 12c-2-10 13-12 13-4 0 6-8 6-8 14v3"/><path d="m85 24-65 28q-5 4 0 5h130q5-1 0-5Z"/></svg></span>
          <img loading="lazy" src="assets/rail${p.id}.webp" alt="${p.color} ${p.name}">
        </button>
        ${saveButton(p)}
        <button class="quick" data-item="${p.id}" aria-label="Choose size for ${p.name}">+</button>
      </div>
      <button data-item="${p.id}" class="description">${p.name}<span class="price">${money(p.price)}</span></button>
      <p class="color">${p.color}</p>
    </article>`).join('');
  const rail=$('#products');
  rail.scrollLeft=0;
  $('#rail-status').textContent=rail.children.length+' pieces on the rail';
  updateRailButtons();
  reveal($$('.card'));
}
const rail=$('#products');
function updateRailButtons(){
  $('#rail-prev').disabled=rail.scrollLeft<2;
  $('#rail-next').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
}
function slideRail(direction){
  rail.scrollBy({left:direction*(rail.firstElementChild.getBoundingClientRect().width+16),behavior:reduced.matches?'instant':'smooth'});
}
$('#rail-prev').onclick=()=>slideRail(-1);
$('#rail-next').onclick=()=>slideRail(1);
rail.addEventListener('scroll',updateRailButtons,{passive:true});
window.addEventListener('resize',updateRailButtons);
function menu(open){
  $('#shop-toggle').setAttribute('aria-expanded',open);
  $('#categories').hidden=!open;
}
$('#shop-toggle').onclick=()=>menu($('#categories').hidden);
document.addEventListener('focusin',e=>{if(!e.target.closest('.shop-menu')) menu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !$('#categories').hidden){menu(false);$('#shop-toggle').focus()}
});

// Drawer navigation preserves the selected size and search term when going back.
const drawer=$('#drawer'), content=$('#content');
let screen=null, stack=[], closing;
const browse='<a class="cta dark" href="#shop" data-filter="All">Shop the drop</a>';
const itemRow=p=>`<button class="row" data-item="${p.id}"><img src="${p.img}" alt=""><span>${p.name}<small>${p.color} · ${money(p.price)}</small></span>${icon('chev')}</button>`;
function results(query){
  const words=query.toLowerCase().trim().split(/\s+/);
  const matched=catalogue.filter(p=>words.every(w=>(p.name+' '+p.type+' '+p.color).toLowerCase().includes(w)));
  $('#results').innerHTML=matched.map(itemRow).join('') || '<p>No pieces found. Try “black”, “jersey” or “hoodie”.</p>';
}
function detail(p){
  return `<div class="detail"><img src="${p.img}" alt="${p.color} ${p.name}">${saveButton(p)}</div>
    <div class="flex"><h3>${p.name}</h3><span class="price">${money(p.price)}</span></div>
    <p class="color">${p.color} · Unisex</p>
    <div class="flex"><b>Choose size</b><button class="under" data-open="guide">Size guide</button></div>
    <div class="sizes" style="margin-top:12px">${sizes.map(s=>`<button data-size="${s}" aria-pressed="${screen.size===s}">${s}</button>`).join('')}</div>
    <div id="size-error" role="alert"></div>
    <button id="add" class="cta dark">Add to bag</button><p>${p.desc}</p>`;
}
const sizeGuide=`<p>Choose your size using body measurements in inches. Use chest for tops and jackets, waist for bottoms.</p>
  <table><thead><tr><th>Size</th><th>Chest</th><th>Waist</th></tr></thead><tbody>
  ${sizes.map((s,i)=>`<tr><td>${s}</td><td>${30+4*i}–${33+4*i}</td><td>${24+3*i}–${26+3*i}</td></tr>`).join('')}
  </tbody></table><p>Measure around the widest part of your chest and your natural waist. Choose the larger size if you’re between sizes.</p><p class="note">Illustrative sizing for this concept collection.</p>`;
const storeInfo=`<details open><summary>Can I order these pieces?</summary><p>RIFTYOUTH is a concept store. You can try the shopping flow using sample prices in Pakistani rupees. No orders are shipped or payments taken.</p></details>
  <details><summary>Where are my saved items?</summary><p>Use the heart in the header to see your wishlist. Your wishlist and bag stay in this browser if local storage is available.</p></details>
  <details><summary>Photography and credits</summary><p>The models, campaign and catalogue images are AI-generated concepts. The denim study is a photograph by Maria Kovalets on <a href="https://unsplash.com/photos/N9t25W-dvDc" target="_blank" rel="noopener">Unsplash</a>.</p></details>`;
const total=()=>bag.reduce((sum,line)=>sum+catalogue[line.id].price*line.qty,0);
function bagView(review=false){
  if(!bag.length) return '<h3>Your bag is empty</h3><p>Pick a piece from Drop 001 to start your fit.</p>'+browse;
  const rows=bag.map(({id,qty,size},i)=>{
    const p=catalogue[id];
    return `<div class="row">
      <img src="${p.img}" alt="${p.name}"><div><span class="label">${p.name}</span>
      <small>${p.color} · ${size} · ${money(p.price*qty)}</small>
      ${review?'<small>Qty '+qty+'</small>':`<div class="quantity">
        <button data-minus="${i}" aria-label="Decrease ${p.name} quantity">−</button>
        <span>${qty}</span><button data-plus="${i}" aria-label="Increase ${p.name} quantity">+</button></div>`}</div>
      ${review?'':`<button class="iconbtn" data-remove="${i}" aria-label="Remove ${p.name}">${icon('cross')}</button>`}</div>`;
  }).join('');
  return rows+`<div class="flex total"><span>${review?'Demo total':'Subtotal'}</span><span>${money(total())}</span></div>`+
    (review?'<p>This is a checkout preview. Completing it clears this bag without placing an order or charging you.</p><button class="cta dark" id="finish">Complete demo</button>':
    '<button class="cta dark" data-open="review">Demo checkout</button><p class="note">Concept store · No real payments or orders</p><button class="under" id="continue">Continue shopping</button>');
}
function render(focus=true){
  const {name,id}=screen;
  let title='', body='';
  switch(name){
    case 'menu':title='Menu';body='<div class="menu">'+links+'<a href="#lookbook">Lookbook</a><a href="#about">About</a><a href="#faq">FAQs</a><a href="#contact">Contact</a></div>';break;
    case 'look':title=looks[id][0];body='<img style="height:40vh;object-position:50% 30%" src="assets/look'+id+'.webp" alt="'+title+' outfit"><p class="edition">Shop the look</p>'+looks[id].slice(1).map(n=>itemRow(catalogue[n])).join('');break;
    case 'item':title='Drop 001';body=detail(catalogue[id]);break;
    case 'guide':title='Size guide';body=sizeGuide;break;
    case 'info':title='Store info';body=storeInfo;break;
    case 'search':title='Search';body='<input id="query" aria-label="Search products" type="search" placeholder="Search by piece or colour" autocomplete="off"><div id="results" aria-live="polite"></div>';break;
    case 'saved':title='Wishlist';body=[...saved].map(n=>itemRow(catalogue[n])).join('')||'<h3>Nothing saved yet</h3><p>Tap the heart on any piece to save it here.</p>'+browse;break;
    case 'cart':title='Shopping bag';body=bagView();break;
    case 'review':title='Review your bag';body=bagView(true);break;
    case 'done':title='Demo complete';body='<h3>That’s a wrap.</h3><p>Your demo checkout is complete. No payment was taken or order sent.</p>'+browse;break;
  }
  $('.back').hidden=!stack.length;
  $('#drawer-title').textContent=title;
  content.innerHTML='<div>'+body+'</div>';
  if(!drawer.open) drawer.showModal();
  scheduleCampaign();
  if(focus){drawer.scrollTop=0;$('#close').focus({preventScroll:true})}
  if(name==='search'){
    const field=$('#query');
    field.value=screen.query||'';
    results(field.value);
    field.oninput=()=>{screen.query=field.value;results(field.value)};
    field.focus();
  }
}
function show(name,id,reset=false){
  clearTimeout(closing);
  drawer.classList.remove('leaving');
  if(reset||!drawer.open) stack=[];
  else stack.push(screen);
  screen={name,id};
  render();
}
function hide(immediate=false){
  clearTimeout(closing);
  if(immediate||reduced.matches){drawer.close();return}
  drawer.classList.add('leaving');
  closing=setTimeout(()=>drawer.close(),230);
}
drawer.addEventListener('cancel',e=>{e.preventDefault();hide()});
drawer.addEventListener('click',e=>{if(e.target===drawer && e.clientX<drawer.getBoundingClientRect().left)hide()});
$('.back').onclick=()=>{screen=stack.pop();render()};
$('#close').onclick=()=>hide();

document.addEventListener('click',e=>{
  const button=e.target.closest('button,a');
  if(!e.target.closest('#shop-toggle')) menu(false);
  if(!button) return;
  const d=button.dataset;
  if(button.matches('a[href^="#"]') && drawer.open) hide(true);
  if(d.filter) displayProducts(d.filter);
  if(d.open) show(d.open);
  if('look' in d) show('look',+d.look);
  if('item' in d) show('item',+d.item);
  if('save' in d){
    const id=+d.save;
    if(saved.has(id)) saved.delete(id);
    else saved.add(id);
    sync();
  }
  if(d.size){
    screen.size=d.size;
    $$('.sizes button').forEach(b=>b.setAttribute('aria-pressed',b===button));
    $('#size-error').textContent='';
  }
  if(button.id==='add'){
    const {id,size}=screen;
    if(!size){$('#size-error').textContent='Select a size to add this piece.';return}
    const existing=bag.find(x=>x.id===id && x.size===size);
    if(existing) existing.qty++;
    else bag.push({id,size,qty:1});
    sync();
    show('cart',null,true);
  }
  if('plus' in d || 'minus' in d || 'remove' in d){
    const index=Number(d.plus??d.minus??d.remove);
    bag[index].qty+='plus' in d?1:-1;
    if('remove' in d||bag[index].qty===0) bag.splice(index,1);
    sync();
    render(false);
    const next=content.querySelector('[data-'+Object.keys(d)[0]+'="'+index+'"]')||$('#close');
    next.focus({preventScroll:true});
  }
  if(button.id==='continue') hide();
  if(button.id==='finish'){
    bag=[];sync();show('done',null,true);
  }
});
displayProducts();
sync();
