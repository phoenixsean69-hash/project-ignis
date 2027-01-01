// EOX Sentinel-2 cloudless 2016; display only, no persistent imagery cache.
export const SATELLITE_URL='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg';
export const SATELLITE_CREDIT='Sentinel-2 cloudless — EOX IT Services GmbH (modified Copernicus Sentinel data 2016)';
export const SATELLITE_MAX_ZOOM=14;
export type SatelliteBounds={west:number;east:number;south:number;north:number;width:number;height:number};
export type ImageTile={x:number;y:number;url:string};
export function imagePixel(lon:number,lat:number,z:number):[number,number]{const n=256*2**z;return [(lon+180)/360*n,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*n/2];}
export function imagePlan(s:SatelliteBounds){
 if(![s.west,s.east,s.north,s.south,s.width,s.height].every(Number.isFinite)||s.west>=s.east||s.south>=s.north||s.west<=-180||s.east>=180||s.south<=-80||s.north>=80||s.width<=0||s.height<=0)throw Error('Invalid imagery bounds.');
 for(let z=SATELLITE_MAX_ZOOM;z>=0;z--){const [a,b]=imagePixel(s.west,s.north,z),[c,d]=imagePixel(s.east,s.south,z);const x0=Math.floor(a/256),y0=Math.floor(b/256),x1=Math.ceil(c/256)-1,y1=Math.ceil(d/256)-1;const cols=x1-x0+1,rows=y1-y0+1;if(cols*rows>24||cols>8||rows>8)continue;
 const tiles:ImageTile[]=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tiles.push({x,y,url:SATELLITE_URL.replace('{z}',String(z)).replace('{x}',String(x)).replace('{y}',String(y))});return {z,x0,y0,width:cols*256,height:rows*256,tiles,pixelMetres:2*Math.PI*6378137*Math.cos((s.north+s.south)*Math.PI/360)/(256*2**z)};}
 throw Error('Imagery selection too large.');
}
export type ImagePlan=ReturnType<typeof imagePlan>;
// Texture is a north-up Web Mercator mosaic. Three.js CanvasTexture uses flipY=true.
export function imageUV(s:SatelliteBounds,p:ImagePlan,x:number,z:number):[number,number]{const lon=s.west+(x/s.width+.5)*(s.east-s.west),lat=s.north-(z/s.height+.5)*(s.north-s.south);const [px,py]=imagePixel(lon,lat,p.z);return [(px-p.x0*256)/p.width,1-(py-p.y0*256)/p.height];}

export function selectedImageRect(s:SatelliteBounds,p:ImagePlan){
 const [x0,y0]=imagePixel(s.west,s.north,p.z),[x1,y1]=imagePixel(s.east,s.south,p.z);
 return {x:x0-p.x0*256,y:y0-p.y0*256,width:x1-x0,height:y1-y0};
}
