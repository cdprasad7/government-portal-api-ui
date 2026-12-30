import L from "leaflet";

export const labels = { hospital: "Hospital", ambulance: "Ambulance", incident: "Incident", pickup: "Pickup" };
type Kind = keyof typeof labels;
const warning = '<path d="M15 5Q18 0 21 5L34 28Q36 33 30 33H6Q0 33 2 28Z" fill="#be253d" stroke="white" stroke-width="2"/><path d="M18 12v9" stroke="white" stroke-width="3.4" stroke-linecap="round"/><circle cx="18" cy="27" r="1.9" fill="white"/>';
const artwork = {
  hospital: '<rect x="1" y="1" width="34" height="34" rx="8" fill="#1757b1" stroke="white" stroke-width="2"/><path fill="white" d="M6 28V14h5v14zm19 0V14h5v14zM12 28V7h12v21h-4v-6h-4v6z"/><path stroke="#1757b1" stroke-width="2.6" d="M18 10v9m-4.5-4.5h9"/>',
  ambulance: '<circle cx="18" cy="18" r="17" fill="#007558" stroke="white" stroke-width="2"/><path fill="white" d="M6 11h15v3h5l5 6v4H6z"/><path fill="#007558" d="M22 16h3l3 4h-6z"/><path stroke="#007558" stroke-width="2.6" d="M13.5 13v9M9 17.5h9"/><g fill="white" stroke="#007558" stroke-width="1.6"><circle cx="11" cy="25" r="3"/><circle cx="25" cy="25" r="3"/></g>',
  incident: warning,
  pickup: warning,
};

// Only static artwork goes into HTML. All API labels use textContent.
function symbol(kind: Kind, size: number) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 36 36" style="display:block;filter:drop-shadow(0 1px 2px #09274742)">${artwork[kind]}</svg>`;
}

export function locationIcon(kind: Kind) {
  const node = document.createElement("span");
  node.innerHTML = symbol(kind, 36);
  node.setAttribute("aria-label", labels[kind]);
  return L.divIcon({className:"aambu-location",html:node,iconSize:[36,36],iconAnchor:[18,18],popupAnchor:[0,-18],tooltipAnchor:[0,-16]});
}

export function LocationLegend({kinds}:{kinds:Kind[]}) {
  const shown = new Set(kinds);
  if (!shown.size) return null;
  return <div aria-label="Map legend" role="group" style={{display:"flex",flexWrap:"wrap",gap:"6px 16px",padding:"8px 2px",fontSize:13,fontWeight:600}}>
    {(["hospital","ambulance","incident","pickup"] as const).filter(k=>shown.has(k)).map(k=>
      <span key={k} style={{display:"inline-flex",alignItems:"center",gap:5}}>
        <span dangerouslySetInnerHTML={{__html:symbol(k,22)}}/>{labels[k]}
      </span>)}
  </div>;
}

export function hospitalPins(map:L.Map,layer:L.LayerGroup,rows:{p:L.LatLngTuple;name:string}[]) {
  const render=()=>{
    layer.clearLayers();
    // Keep every geographic anchor. Separate overlapping symbols in screen pixels.
    const used:L.Point[]=[];
    for (const row of rows) {
      const at=map.project(row.p,map.getZoom());
      let point=at;
      for(let n=1;used.some(p=>Math.abs(p.x-point.x)<39 && Math.abs(p.y-point.y)<39);n++){
        const ring=Math.ceil((Math.sqrt(n+1)-1)/2);
        const angle=(n-(2*ring-1)**2)*Math.PI/(4*ring);
        point=at.add(L.point(44*ring*Math.cos(angle),44*ring*Math.sin(angle)));
      }
      used.push(point);
      const icon=locationIcon("hospital");
      const delta=point.subtract(at);
      if(delta.x || delta.y){
        icon.options.iconAnchor=[18-delta.x,18-delta.y];
        icon.options.popupAnchor=[delta.x,delta.y-18];
        L.polyline([row.p,map.unproject(point,map.getZoom())],{weight:1.5,color:"#007d76",interactive:false}).addTo(layer);
      }
      const title=document.createElement("span");
      title.textContent=row.name;
      L.marker(row.p,{icon,title:row.name,riseOnHover:true}).addTo(layer).bindPopup(title);
    }
  };
  render();
  map.on("zoomend",render);
  return ()=>{map.off("zoomend",render);};
}
