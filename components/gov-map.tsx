"use client";

import {useEffect,useState} from 'react';
import {emergencyAPI,getField} from '@/lib/gov-emergency';
import {HospitalLocations,validFacility,type Facility} from './hospital-locations';
import dynamic from "next/dynamic";

export type GovMapMarker = {
  id: string;
  p: [number, number];
  k: "incident" | "ambulance" | "hospital";
  t: string;
};

const Inner = dynamic(
  () => import("./gov-map-inner"),
  {
    ssr: false,
    loading: () => (
      <div
        className="mini-map"
        style={{
          height: 240,
          display: "grid",
          placeItems: "center",
          color: "var(--muted)",
          fontSize: 13,
        }}
      >
        Loading map...
      </div>
    ),
  }
);

export function GovMap({
  height = 280,
  fleetOnly = false,
  incidentIds,
  points = [],
  markers = [],
}: {
  height?: number;
  fleetOnly?: boolean;
  incidentIds?: string[];
  markers?: GovMapMarker[];
  points?: {lat:number;lng:number;kind:"incident"|"ambulance";text:string}[];
}) {
  markers = [...markers,...points.map((p,i):GovMapMarker=>({id:String(i),k:p.kind,t:p.text,p:[p.lat,p.lng]}))];
  const [rows,setRows] = useState<(Facility & {id:string})[]>([]);
  const [notice,setNotice] = useState("Loading hospitals…");
  useEffect(()=>{
    if(fleetOnly)return;
    const c=new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh(){
      try {
        const result=await emergencyAPI.hospitals(c.signal);
        if(c.signal.aborted)return;
        const approved=result.filter(h=>h.status?.trim().toLowerCase()==="approved");
        setRows(approved.map(h=>({id:h.id,name:getField(h,'name',h.id),lat:h.data.latitude,lng:h.data.longitude})));
        setNotice(approved.length ? "" : "No approved hospitals returned.");
      } catch {
        if(!c.signal.aborted){setRows([]);setNotice("Hospital directory unavailable.");}
      } finally {
        if(!c.signal.aborted)timer=setTimeout(refresh,60000);
      }
    }
    void refresh();
    return ()=>{c.abort(); clearTimeout(timer)};
  },[fleetOnly]);
  const combined:GovMapMarker[]=fleetOnly ? markers.filter(m=>m.k==="ambulance") : [...markers,...rows.filter(validFacility).map(r=>({
    id:r.id,k:'hospital' as const,p:[Number(r.lat),Number(r.lng)] as [number,number],t:r.name
  }))];
  return (
    <><Inner
      height={height}
      incidentIds={incidentIds}
      markers={combined}
    />
    {fleetOnly ? <small role="status">{combined.length ? combined.length+" ambulance(s) mapped" : "No ambulance GPS reported. Check driver location sharing."}</small> : notice ? <small role="status">{notice}</small> : <HospitalLocations rows={rows}/>}
    </>
  );
}