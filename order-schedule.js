(function(root){
  function availableDates(now=new Date(),days=35){
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now);
    const local=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    const base=new Date(Date.UTC(+local.year,+local.month-1,+local.day));
    const result=[];
    for(let offset=1;offset<=days;offset++){
      const date=new Date(base);date.setUTCDate(base.getUTCDate()+offset);
      const iso=date.toISOString().slice(0,10);
      const december=iso>='2026-12-21'&&iso<='2026-12-31'&&!(iso>='2026-12-24'&&iso<='2026-12-27');
      const january=(iso>='2027-01-02'&&iso<='2027-01-15')||iso==='2027-01-22'||iso==='2027-01-29';
      if(!january||iso==='2027-01-10')continue;
      // Fixed Irish-local cutoff, rather than a rolling number of hours.
      if(offset===1&&+local.hour>=20)continue;
      result.push(date.toISOString().slice(0,10));
    }
    return result;
  }
  function dailyCapacity(iso){if(iso==='2027-01-10')return 0;if(iso==='2027-01-02')return 2;return ((iso>='2027-01-02'&&iso<='2027-01-15')||iso==='2027-01-22'||iso==='2027-01-29')?3:null;}
  root.RaizSchedule={availableDates,dailyCapacity};
  if(typeof module!=='undefined')module.exports=root.RaizSchedule;
})(typeof window==='undefined'?globalThis:window);
