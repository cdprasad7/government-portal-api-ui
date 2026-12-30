export type Facility = {name:string;lat:unknown;lng:unknown};

export function validFacility({lat,lng}:Facility) {
  const numeric=(v:unknown)=>typeof v==='number'||(typeof v==='string'&&v.trim()!=='');
  return numeric(lat)&&numeric(lng)&&Math.abs(Number(lat))<=90&&Math.abs(Number(lng))<=180&&(Number(lat)!==0||Number(lng)!==0);
}

export function HospitalLocations({rows}:{rows:Facility[]}) {
  if(!rows.length) return null;
  const valid=rows.filter(validFacility);
  const positions=valid.map(r=>Number(r.lat)+','+Number(r.lng));
  const missing=rows.filter(r=>!validFacility(r));
  const shared=valid.filter((_,i)=>positions.indexOf(positions[i])!==positions.lastIndexOf(positions[i]));
  return <div style={{fontSize:13,lineHeight:1.55,margin:'6px 0',color:'var(--muted,#46566a)'}}>
    <details open={missing.length>0 || shared.length>0}>
      <summary style={{cursor:'pointer',fontWeight:600}}>Hospitals · {valid.length} of {rows.length} mapped</summary>
      <ul style={{paddingLeft:18,maxHeight:170,overflow:'auto',marginBlock:5}}>
        {rows.map((r,i)=><li key={i}>{r.name} · {!validFacility(r)?'Coordinates needed':shared.includes(r)?'Shared location':'Mapped'}</li>)}
      </ul>
    </details>
    {missing.length>0 && <div role="status">Coordinates needed for {missing.map(r=>r.name).join(', ')}.</div>}
    {shared.length>0 && <div>Shared map location · {shared.map(r=>r.name).join(', ')}</div>}
  </div>;
}
