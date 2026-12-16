// Minimal, uncompressed OOXML workbook. All values are literal text, never formulas.
const enc = new TextEncoder();
const xml = (s: string) => s.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '').replace(/_x[0-9a-fA-F]{4}_/g, m => '_x005F_' + m.slice(1)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;').replace(/\r/g,'&#13;');
function col(i: number): string { let s=''; for(i++;i;i=Math.floor((i-1)/26)) s=String.fromCharCode(65+(i-1)%26)+s; return s; }
function crc(bytes: Uint8Array) { let c=0xffffffff; for(const b of bytes){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0; }
function zip(files: Record<string,string>): Uint8Array {
 const local: Uint8Array[]=[];const central: Uint8Array[]=[];let offset=0,centralSize=0;
 for(const [name,value] of Object.entries(files)){
  const n=enc.encode(name), b=enc.encode(value), sum=crc(b);
  const h=new Uint8Array(30+n.length), v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);h.set(n,30);
  const c=new Uint8Array(46+n.length), w=new DataView(c.buffer);
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(14,33,true);w.setUint32(16,sum,true);w.setUint32(20,b.length,true);w.setUint32(24,b.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);c.set(n,46);
  local.push(h,b);central.push(c);offset+=h.length+b.length;centralSize+=c.length;
 }
 const end=new Uint8Array(22), e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 const result=new Uint8Array(offset+centralSize+22);let pos=0;for(const part of [...local,...central,end]){result.set(part,pos);pos+=part.length;}return result;
}
export function buildExcel(rows: readonly (readonly string[])[], sheetName='Data') {
 if(rows.length>1048576)throw Error('Excel row limit exceeded');
 const widths:number[]=[];
 const body=rows.map((row,i)=>{if(row.length>16384)throw Error('Excel column limit exceeded');return `<row r="${i+1}">${row.map((value,j)=>{const s=String(value??'');if(s.length>32767)throw Error('Excel cell text limit exceeded');widths[j]=Math.min(45,Math.max(widths[j]??12,s.length+2));return `<c r="${col(j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${xml(s)}</t></is></c>`;}).join('')}</row>`;}).join('');
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main', rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships', pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const safeName=sheetName.replace(/[\\/?*\[\]:]/g,'_').replace(/^'+|'+$/g,'').slice(0,31)||'Data';
 return zip({
 '[Content_Types].xml':`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
 '_rels/.rels':`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${xml(safeName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}">${widths.length?'<cols>'+widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')+'</cols>':''}<sheetData>${body}</sheetData></worksheet>`
 });
}
export function downloadExcel(rows: readonly (readonly string[])[], filename: string, sheetName='Data') {
 const bytes=buildExcel(rows,sheetName);const url=URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
