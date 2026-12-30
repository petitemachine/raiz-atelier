// One shared calculation for the basket, review and WhatsApp request.
(function (root) {
  function calculate(items) {
    const units = i => i.count * (i.pack + (i.extra || 0));
    const base = {'Traditional Conchas':450,'Talavera Conchas':450,'Gourmet Butter Conchas':500,'Mazapán Conchas':500,'Oaxacan Pan de Muerto':550};
    const lines = items.map(i => {
      const quantity = units(i);
      const roscaBase={'Traditional Rosca de Reyes':3600,'Signature Brioche Rosca':4200}[i.name];
      const fillings={'Traditional Rosca de Reyes':['Without filling','Homemade pineapple jam'],'Signature Brioche Rosca':['Without filling','Apple & cream cheese']};
      if(roscaBase!==undefined && (!fillings[i.name].includes(i.flavour)||i.pack!==1||i.extra))throw Error('Invalid Rosca selection');
      const unit = roscaBase!==undefined ? roscaBase+(i.flavour==='Without filling'?0:400) : i.name === 'Pan de Muerto' ? 650 : base[i.name];
      if (!Number.isInteger(quantity) || quantity < 1 || unit === undefined) throw Error('Invalid basket');
      const cents=i.name==='Talavera Conchas' && i.pack===5 ? i.count*(2000+(i.extra||0)*450) : quantity*unit;
      return {...i, quantity, cents};
    });
    const pan = lines.filter(i => i.name === 'Pan de Muerto').reduce((n,i) => n+i.quantity,0);
    const best = [0];
    for (let n=1;n<=pan;n++) best[n]=Math.min(best[n-1]+650,n>=4?best[n-4]+2400:Infinity,n>=6?best[n-6]+3500:Infinity);
    const panDiscount = pan*650-best[pan];
    // Traditional vanilla/chocolate share the four-piece price; premium varieties do not.
    const conchas = lines.filter(i => i.name === 'Traditional Conchas').reduce((n,i)=>n+i.quantity,0);
    const conchaDiscount = conchas>=4 ? conchas*50 : 0;
    const gross = lines.reduce((n,i)=>n+i.cents,0);
    return {lines,panDiscount,conchaDiscount,total:gross-panDiscount-conchaDiscount,quantity:lines.reduce((n,i)=>n+i.quantity,0)};
  }
  root.RaizOrder = {calculate};
  if(typeof module!=='undefined') module.exports = root.RaizOrder;
})(typeof window==='undefined'?globalThis:window);
