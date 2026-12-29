export type WeatherDraft = { temperature: string; humidity: string; windSpeed: string; windDirection: string; observedAt: string; source: string };
export type WeatherRecord = { id: string; temperature: number; humidity: number; windSpeed: number; windDirection: number; observedAt: string; source: string };
export type Scenario = { name: string; hours: number; weatherId: string };
export type SavedScenario = Scenario & { id: string; savedAt: string };
export type LabState = { weather: WeatherRecord[]; scenarios: SavedScenario[]; draft: Scenario };
export type InputCheck = { label: string; ok: boolean; explanation: string };
export const emptyWeather: WeatherDraft = {temperature:'',humidity:'',windSpeed:'',windDirection:'',observedAt:'',source:''};
export const initialState: LabState = {weather:[],scenarios:[],draft:{name:'',hours:6,weatherId:''}};
export function checkWeather(d: WeatherDraft): string[] {
 const errors: string[] = [];
 const numeric = (v:string, low:number, high:number) => v.trim() !== '' && Number.isFinite(Number(v)) && Number(v)>=low && Number(v)<=high;
 if(!numeric(d.temperature,-100,70)) errors.push('Temperature must be between −100 and 70 °C.');
 if(!numeric(d.humidity,0,100)) errors.push('Relative humidity must be between 0 and 100%.');
 if(!numeric(d.windSpeed,0,150)) errors.push('Wind speed must be between 0 and 150 m/s.');
 if(!numeric(d.windDirection,0,359.999)) errors.push('Wind direction must be at least 0° and below 360°.');
 if(!d.observedAt || !Number.isFinite(Date.parse(d.observedAt))) errors.push('Enter a valid observation date and time.');
 if(!d.source.trim()) errors.push('Describe the observation source.');
 return errors;
}
export function inputChecks(s: Scenario, weather: WeatherRecord[]): InputCheck[] {
 return [
 {label:'Scenario identity',ok:s.name.trim().length>0,explanation:'A descriptive scenario name is required.'},
 {label:'Time horizon',ok:Number.isInteger(s.hours)&&s.hours>=1&&s.hours<=24,explanation:'Choose an integer between 1 and 24 hours.'},
 {label:'Weather observation',ok:weather.some(w=>w.id===s.weatherId),explanation:'Attach a saved manual observation from Atmosphere.'},
 {label:'Terrain raster',ok:false,explanation:'Scientific terrain data ingestion is not implemented.'},
 {label:'Fuel model',ok:false,explanation:'Calibrated local vegetation and fuel data are not connected.'},
 {label:'Numerical engine',ok:false,explanation:'No numerical engine or validated wildfire forecast is available.'},
 {label:'Historical reference',ok:false,explanation:'Independent observed fire perimeters have not been imported.'},
 ];
}
export function makeWeather(d: WeatherDraft, id:string): WeatherRecord {
 const errors=checkWeather(d); if(errors.length)throw new Error(errors.join(' '));
 return {id,temperature:Number(d.temperature),humidity:Number(d.humidity),windSpeed:Number(d.windSpeed),windDirection:Number(d.windDirection),observedAt:new Date(d.observedAt).toISOString(),source:d.source.trim()};
}
export function saveScenario(s: Scenario, weather: WeatherRecord[], id:string, savedAt:string): SavedScenario {
 if(inputChecks(s,weather).slice(0,3).some(c=>!c.ok))throw new Error('Complete the scenario identity, time horizon and weather input.');
 return {...s,name:s.name.trim(),id,savedAt};
}
