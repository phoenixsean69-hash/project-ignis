import type { Coord } from './geospatial';
export type P = [number,number];
export type Selection={boundary:Coord[]; west:number; east:number; south:number; north:number; width:number; height:number; nx:number; ny:number; polygon:P[]; ears:P[][]};
export type Tile={z:number;x:number;y:number;url:string};
export const SOURCE='https://registry.opendata.aws/terrain-tiles/';
const R=6371008.8, rad=Math.PI/180, EPS=1e-10;
const cross=(a:P,b:P,c:P)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const equal=(a:P,b:P)=>Math.abs(a[0]-b[0])<EPS&&Math.abs(a[1]-b[1])<EPS;
function on(a:P,b:P,p:P){return Math.abs(cross(a,b,p))<EPS&&p[0]>=Math.min(a[0],b[0])-EPS&&p[0]<=Math.max(a[0],b[0])+EPS&&p[1]>=Math.min(a[1],b[1])-EPS&&p[1]<=Math.max(a[1],b[1])+EPS;}
function intersects(a:P,b:P,c:P,d:P){const p=cross(a,b,c),q=cross(a,b,d),r=cross(c,d,a),s=cross(c,d,b);return (p*q<0&&r*s<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b);}
function signed(p:P[]){return p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0)/2;}
function triangulate(p:P[]):P[][] {const v=signed(p)>0?[...p]:[...p].reverse();const out:P[][]=[];
 while(v.length>3){let found=false;for(let i=0;i<v.length;i++){const a=v[(i+v.length-1)%v.length],b=v[i],c=v[(i+1)%v.length];if(cross(a,b,c)<=EPS)continue;if(v.some((q,j)=>j!==i&&j!==(i+1)%v.length&&j!==(i+v.length-1)%v.length&&cross(a,b,q)>=-EPS&&cross(b,c,q)>=-EPS&&cross(c,a,q)>=-EPS))continue;out.push([a,b,c]);v.splice(i,1);found=true;break;}if(!found)throw Error('Boundary cannot be triangulated. Redraw a simple polygon.');}out.push(v);return out;}
export function prepareSelection(input:Coord[],maxSegments=96):Selection{
 if(input.length<3||input.length>65||!input.every(p=>p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<180&&Math.abs(p[1])<80))throw Error('Choose 3–64 valid boundary vertices within latitude 80°.');
 const b=input.map(p=>[...p] as Coord);if(equal(b[0],b[b.length-1]))b.pop();if(b.length<3||b.length>64)throw Error('Choose 3–64 distinct vertices.');
 const west=Math.min(...b.map(p=>p[0])),east=Math.max(...b.map(p=>p[0])),south=Math.min(...b.map(p=>p[1])),north=Math.max(...b.map(p=>p[1]));
 const width=(east-west)*rad*R*Math.cos((north+south)/2*rad),height=(north-south)*rad*R;
 if(Math.min(width,height)<100||Math.max(width,height)>50000)throw Error('Select an area at least 100 m wide and long, and no more than 50 km across.');
 let p:P[]=b.map(q=>[(q[0]-west)/(east-west),(north-q[1])/(north-south)]);
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){if(equal(p[i],p[j]))throw Error('Duplicate boundary vertex.');if(j===i+1||(i===0&&j===p.length-1))continue;if(intersects(p[i],p[(i+1)%p.length],p[j],p[(j+1)%p.length]))throw Error('Boundary crosses itself. Redraw a simple polygon.');}
 // Remove redundant collinear vertices, but reject overlapping adjacent edges.
 let changed=true;while(changed&&p.length>3){changed=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length];if(Math.abs(cross(a,p[i],c))<EPS){if(!on(a,c,p[i]))throw Error('Boundary doubles back.');p.splice(i,1);changed=true;break;}}}
 if(Math.abs(signed(p))*width*height<100)throw Error('Boundary has insufficient area.');
 const n=Math.max(8,Math.min(256,Math.round(maxSegments)));const nx=Math.max(4,Math.round(n*width/Math.max(width,height))),ny=Math.max(4,Math.round(n*height/Math.max(width,height)));
 return {boundary:b,west,east,south,north,width,height,nx,ny,polygon:p,ears:triangulate(p)};
}
export function worldPixel(lon:number,lat:number,z:number):P {const n=256*2**z;return [(lon+180)/360*n,(1-Math.asinh(Math.tan(lat*rad))/Math.PI)/2*n];}
export function decodeHeight(r:number,g:number,b:number){return r*256+g+b/256-32768;}
// Pixel centres are at integer + 0.5 in Web Mercator world pixels.
export function bilinearPixel(wx:number,wy:number,read:(x:number,y:number)=>number){
 const x=wx-.5,y=wy-.5,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const a=read(ix,iy),b=read(ix+1,iy),c=read(ix,iy+1),d=read(ix+1,iy+1);
 if(![a,b,c,d].every(Number.isFinite))throw Error('Source elevation missing.');
 return (1-fy)*((1-fx)*a+fx*b)+fy*((1-fx)*c+fx*d);
}
export function tilePlan(s:Selection){
 for(let zoom=14;zoom>=0;zoom--){
  const a=worldPixel(s.west,s.north,zoom),b=worldPixel(s.east,s.south,zoom),n=2**zoom;
  const x0=Math.max(0,Math.floor((a[0]-.5)/256)),x1=Math.min(n-1,Math.floor((Math.floor(b[0]-.5)+1)/256));
  const y0=Math.max(0,Math.floor((a[1]-.5)/256)),y1=Math.min(n-1,Math.floor((Math.floor(b[1]-.5)+1)/256));
  if((x1-x0+1)*(y1-y0+1)>24)continue;
  const tiles:Tile[]=[];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tiles.push({z:zoom,x,y,url:`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${x}/${y}.png`});
  return {zoom,tiles,pixelMeters:2*Math.PI*6378137*Math.cos((s.north+s.south)/2*rad)/(256*2**zoom)};
 }
 throw Error('Selection exceeds elevation tile budget.');
}
export function gridElevation(grid:number[],nx:number,ny:number,u:number,v:number){const x=Math.max(0,Math.min(nx,u*nx)),y=Math.max(0,Math.min(ny,v*ny)),ix=Math.min(nx-1,Math.floor(x)),iy=Math.min(ny-1,Math.floor(y)),fx=x-ix,fy=y-iy;const i=iy*(nx+1)+ix;return (1-fy)*((1-fx)*grid[i]+fx*grid[i+1])+fy*((1-fx)*grid[i+nx+1]+fx*grid[i+nx+2]);}
function clip(poly:P[],axis:0|1,k:number,greater:boolean):P[]{const out:P[]=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],inside=(q:P)=>greater?q[axis]>=k-EPS:q[axis]<=k+EPS,ia=inside(a),ib=inside(b);if(ia)out.push(a);if(ia!==ib){const t=(k-a[axis])/(b[axis]-a[axis]);const q:P=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];q[axis]=k;out.push(q);}}return out;}
export type TerrainMesh={positions:number[];indices:number[];min:number;max:number;area:number};
export function meshSelection(s:Selection,grid:number[]):TerrainMesh{if(grid.length!==(s.nx+1)*(s.ny+1)||grid.some(h=>!Number.isFinite(h)))throw Error('Elevation grid incomplete.');const positions:number[]=[],indices:number[]=[],map=new Map<string,number>();let min=Infinity,max=-Infinity,area=0;
 function vertex(p:P){const key=`${Math.round(p[0]*1e9)},${Math.round(p[1]*1e9)}`;const existing=map.get(key);if(existing!==undefined)return existing;const h=gridElevation(grid,s.nx,s.ny,p[0],p[1]);min=Math.min(min,h);max=Math.max(max,h);const i=positions.length/3;positions.push((p[0]-.5)*s.width,h,(p[1]-.5)*s.height);map.set(key,i);return i;}
 for(const ear of s.ears){const x0=Math.max(0,Math.floor(Math.min(...ear.map(p=>p[0]))*s.nx)),x1=Math.min(s.nx-1,Math.floor(Math.max(...ear.map(p=>p[0]))*s.nx)),y0=Math.max(0,Math.floor(Math.min(...ear.map(p=>p[1]))*s.ny)),y1=Math.min(s.ny-1,Math.floor(Math.max(...ear.map(p=>p[1]))*s.ny));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const p=clip(clip(clip(clip(ear,0,x/s.nx,true),0,(x+1)/s.nx,false),1,y/s.ny,true),1,(y+1)/s.ny,false);for(let j=1;j+1<p.length;j++){const a=cross(p[0],p[j],p[j+1])/2;if(a<=EPS)continue;const i0=vertex(p[0]),i1=vertex(p[j]),i2=vertex(p[j+1]);if(i0===i1||i1===i2||i0===i2)continue;indices.push(i0,i2,i1);area+=a*s.width*s.height;}}}
 if(!indices.length)throw Error('Selected area is too narrow for a mesh.');return {positions,indices,min,max,area};}
export function toObj(mesh:TerrainMesh,s:Selection){const lines=['# Ignis Nexus - Mapzen Terrain Tiles, '+SOURCE,'# Units: metres. X east, Y elevation, Z south. Approximate local equirectangular projection.',`# Origin longitude ${(s.west+s.east)/2}, latitude ${(s.south+s.north)/2}; vertical datum inherited from source.`];for(let i=0;i<mesh.positions.length;i+=3)lines.push(`v ${mesh.positions.slice(i,i+3).map(x=>x.toFixed(4)).join(' ')}`);for(let i=0;i<mesh.indices.length;i+=3)lines.push(`f ${mesh.indices.slice(i,i+3).map(x=>x+1).join(' ')}`);return lines.join('\n')+'\n';}

// Conservative research default for SRTM-like terrain; not a source-specific accuracy claim.
export function sourceAwareSegments(s:Selection, tilePixelMetres:number, nominalMetres=30){
 if(!Number.isFinite(tilePixelMetres)||tilePixelMetres<=0||!Number.isFinite(nominalMetres)||nominalMetres<=0)throw Error('Invalid source spacing.');
 return Math.max(8,Math.min(256,Math.ceil(Math.max(s.width,s.height)/Math.max(tilePixelMetres,nominalMetres))));
}
