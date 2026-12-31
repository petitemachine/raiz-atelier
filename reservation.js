(() => {
  const form=document.getElementById('order-form'),steps=[...form.querySelectorAll('.reservation-step')];
  const next=document.getElementById('reservation-next'),back=document.getElementById('reservation-back'),calendar=document.getElementById('reservation-calendar');
  const products=[...form.querySelectorAll('.reservation-product')],error=document.getElementById('order-error');
  const es=()=>document.documentElement.lang==='es';let step=0;
  function show(index){step=index;steps.forEach((el,i)=>el.hidden=i!==index);form.querySelectorAll('.reservation-progress li').forEach((el,i)=>{el.classList.toggle('active',i===index);if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});back.hidden=index===0;next.hidden=index===3;back.textContent=es()?'Atrás':'Back';next.textContent=es()?'Continuar →':'Continue →';error.textContent='';document.getElementById('complete-order-review').hidden=true;if(index===1)conchas();if(index===3){document.getElementById('reservation-date-summary').textContent=(es()?'Entrega: ':'Delivery: ')+(dateInput.selectedOptions[0]?.textContent||'');} }
  function dates(){
    const available=new Set(RaizSchedule.availableDates());calendar.replaceChildren();
    (es()?['L','M','M','J','V','S','D']:['M','T','W','T','F','S','S']).forEach(day=>{const el=document.createElement('span');el.textContent=day;calendar.append(el);});
    for(let i=0;i<4;i++)calendar.append(document.createElement('span'));
    for(let day=1;day<=31;day++){
      const value='2027-01-'+String(day).padStart(2,'0'),button=document.createElement('button');button.type='button';button.textContent=day;button.disabled=!available.has(value);button.setAttribute('aria-pressed',String(dateInput.value===value));button.setAttribute('aria-label',new Intl.DateTimeFormat(es()?'es-ES':'en-IE',{day:'numeric',month:'long',weekday:'long',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')));
      const cap=RaizSchedule.dailyCapacity(value);if(cap>0){const label=document.createElement('small');label.textContent=cap===2?(es()?'Quedan 2 cupos':'2 slots left'):(es()?'Máx. '+cap+' cupos':cap+' slots max');label.style.cssText='display:block;font-size:10px;margin-top:4px';button.append(label);button.setAttribute('aria-label',button.getAttribute('aria-label')+(es()?' · Máximo '+cap+' roscas':' · Maximum '+cap+' Roscas'));}
      button.onclick=()=>{dateInput.value=value;dateInput.dispatchEvent(new Event('change',{bubbles:true}));dates();};calendar.append(button);
    }
    document.getElementById('chosen-date').textContent=dateInput.value?dateInput.selectedOptions[0].textContent:(es()?'Elige un día disponible.':'Choose an available day.');
  }
  const conchaChoices=[['Traditional Conchas','Vanilla',4.5,'Vanilla concha','Concha de vainilla'],['Traditional Conchas','Chocolate',4.5,'Chocolate concha','Concha de chocolate'],['Talavera Conchas','Talavera',4.5,'Talavera concha','Concha Talavera'],['Gourmet Butter Conchas','Mexican Vanilla',5,'Gourmet vanilla','Gourmet vainilla'],['Gourmet Butter Conchas','Cocoa',5,'Gourmet cocoa','Gourmet cacao'],['Mazapán Conchas','Mazapán',5,'Mazapán concha','Concha de mazapán']];
  function conchas(){
    const container=document.getElementById('reservation-concha-options');container.replaceChildren();
    conchaChoices.forEach(([name,flavour,price,en,spanish])=>{const row=document.createElement('div');row.className='reservation-concha-row';const label=document.createElement('p');label.textContent=(es()?spanish:en)+' · '+money(price);const controls=document.createElement('div');controls.className='reserve-counter';const qty=document.createElement('output');qty.textContent=cart.filter(i=>i.name===name&&i.flavour===flavour).reduce((n,i)=>n+i.count*i.pack,0);function change(delta){let item=cart.find(i=>i.name===name&&i.flavour===flavour&&i.pack===1);if(!item&&delta>0){item={name,flavour,count:0,pack:1,extra:0};cart.push(item);}if(item){item.count=Math.max(0,item.count+delta);if(!item.count)cart.splice(cart.indexOf(item),1);}drawCart();conchas();document.getElementById('reservation-product-total').textContent='Subtotal: '+money(RaizOrder.calculate(cart).total/100);}
    for(const delta of [-1,1]){const button=document.createElement('button');button.type='button';button.textContent=delta<0?'−':'+';button.setAttribute('aria-label',(delta<0?(es()?'Quitar ':'Remove '):(es()?'Añadir ':'Add '))+(es()?spanish:en));button.onclick=()=>change(delta);controls.append(button);if(delta<0)controls.append(qty);}row.append(label,controls);container.append(row);});
  }
  function sync(){
    for(let i=cart.length-1;i>=0;i--)if(products.some(p=>p.dataset.name===cart[i].name))cart.splice(i,1);
    products.forEach(product=>{const count=Number(product.querySelector('.reserve-quantity').value);if(Number.isInteger(count)&&count>0&&count<=100)cart.push({name:product.dataset.name,flavour:product.querySelector('.reserve-filling').value,count,pack:1,extra:0});});drawCart();
    document.getElementById('reservation-product-total').textContent=(es()?'Subtotal: ':'Subtotal: ')+money(RaizOrder.calculate(cart).total/100);
  }
  // Restore selections if the visitor returns to an unfinished order.
  products.forEach(product=>{
    const item=cart.find(item=>item.name===product.dataset.name);if(item){product.querySelector('.reserve-quantity').value=item.count;product.querySelector('.reserve-filling').value=item.flavour;}
    const qty=product.querySelector('.reserve-quantity');product.querySelector('.reserve-plus').onclick=()=>{qty.value=Math.min(100,(Number(qty.value)||0)+1);sync();};product.querySelector('.reserve-minus').onclick=()=>{qty.value=Math.max(0,(Number(qty.value)||0)-1);sync();};qty.oninput=sync;product.querySelector('.reserve-filling').onchange=sync;
  });
  next.onclick=()=>{
    error.textContent='';
    if(step===0){const chosen=dateInput.value;populateDates();dates();if(!chosen||dateInput.value!==chosen){error.textContent=es()?'Elige una fecha disponible.':'Choose an available date.';return;}}
    if(step===1){const conchaCount=RaizOrder.calculate(cart).lines.filter(i=>i.name.includes('Conchas')).reduce((n,i)=>n+i.quantity,0);if(conchaCount>0&&conchaCount<3){error.textContent=es()?'Elige al menos 3 conchas. Puedes combinar sabores.':'Choose at least 3 conchas. You can mix flavours.';return;}if(products.some(p=>!p.querySelector('.reserve-quantity').reportValidity()))return;sync();if(!cart.length){error.textContent=es()?'Elige al menos una rosca.':'Choose at least one Rosca.';return;}const cap=RaizSchedule.dailyCapacity(dateInput.value),count=cart.filter(i=>i.name.includes('Rosca')).reduce((n,i)=>n+i.count,0);if(cap!==null&&count>cap){error.textContent=es()?'El cupo para esta fecha es de '+cap+' roscas. Elige otra fecha o reduce la cantidad.':'Capacity for this date is '+cap+' Roscas. Choose another date or reduce the quantity.';return;}}
    if(step===2){for(const input of steps[2].querySelectorAll('input,select,textarea'))if(!input.reportValidity())return;}
    show(Math.min(step+1,3));form.scrollIntoView({behavior:'smooth',block:'start'});
  };
  back.onclick=()=>show(Math.max(0,step-1));
  document.querySelectorAll('.reserve-link').forEach(link=>link.onclick=()=>{const product=products.find(p=>p.dataset.name===link.dataset.rosca);if(product&&Number(product.querySelector('.reserve-quantity').value)===0){product.querySelector('.reserve-quantity').value=1;sync();}show(0);dates();});
  document.querySelectorAll('a[href="#order"]:not(.reserve-link)').forEach(link=>link.addEventListener('click',()=>show(0)));
  document.getElementById('site-language').addEventListener('change',()=>{dates();show(step);});
  document.querySelectorAll('#availability .festive-grid [aria-label]').forEach(cell=>{
    const value=cell.getAttribute('aria-label').slice(0,10);
    if(!RaizSchedule.availableDates().includes(value))return;
    cell.setAttribute('role','button');cell.tabIndex=0;cell.classList.add('bookable-date');
    function choose(){populateDates();if(!RaizSchedule.availableDates().includes(value)){cell.classList.remove('available');cell.classList.add('closed');cell.setAttribute('aria-disabled','true');return;}dateInput.value=value;dateInput.dispatchEvent(new Event('change',{bubbles:true}));dates();show(1);form.scrollIntoView({behavior:'smooth',block:'start'});}
    cell.addEventListener('click',choose);cell.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose();}});
  });
  window.addEventListener('focus',dates);setInterval(()=>{populateDates();dates();},30000);show(0);dates();
})();
