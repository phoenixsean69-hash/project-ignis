import type { ReactNode } from 'react';
import type { InputCheck } from '../workspace-model';
// Utility strokes share the Nexus 24px grid without changing the scientific sprite.
const utilityPaths = {
 layers:'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
 database:'M4 6c0-2 3.6-3 8-3s8 1 8 3-3.6 3-8 3-8-1-8-3ZM4 6v6c0 2 3.6 3 8 3s8-1 8-3V6M4 12v6c0 2 3.6 3 8 3s8-1 8-3v-6',
 search:'M10.5 3.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l5 5',
 ruler:'M3 17 17 3l4 4L7 21 3 17ZM7 13l3 3m1-7 2 2m2-6 3 3',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 check:'m5 12 4 4L19 6',
 clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',
 chart:'M4 3v17h17M8 16v-5m5 5V7m5 9V4',
 file:'M5 3h9l5 5v13H5ZM14 3v5h5M8 12h8m-8 4h8',
 sliders:'M4 7h16M4 17h16M9 4v6m6 4v6',
 save:'M4 3h13l3 3v15H4ZM8 3v6h8V3M8 21v-7h8v7',
 temperature:'M10 14V5a2 2 0 0 1 4 0v9a5 5 0 1 1-4 0ZM12 10v7',
 droplet:'M12 3c-3 4-7 8-7 12a7 7 0 1 0 14 0c0-4-4-8-7-12Z',
 compass:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM16 8l-2 6-6 2 2-6 6-2Z',
 calendar:'M4 6h16v15H4ZM4 10h16M8 3v5m8-5v5',
 first:'M5 5v14m14-14-10 7 10 7Z',
 previous:'M16 5 6 12l10 7Z',
 next:'m8 5 10 7-10 7Z',
 last:'M19 5v14M5 5l10 7-10 7Z',
} as const;
export function Glyph({name,size=16}:{name:string;size?:number}){const path=utilityPaths[name as keyof typeof utilityPaths];return <svg className="nexus-glyph" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{path?<path d={path} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>:<use href={`#nexus-${name}`}/>}</svg>}
export function IconLabel({name,children}:{name:string;children:ReactNode}){return <span className="icon-label"><Glyph name={name}/><span>{children}</span></span>}
export function WorkspaceHeading({title,description,children}:{title:string;description:string;children?:ReactNode}){return <div className="ws-heading"><div><h1>{title}</h1><p>{description}</p></div>{children}</div>}
export function CheckList({checks}:{checks:InputCheck[]}){return <div className="check-list">{checks.map(c=><div className="check-item" key={c.label}><div><strong>{c.label}</strong><p className="hint">{c.explanation}</p></div><span className={c.ok?'check-pass':'check-pending'}><IconLabel name={c.ok?'check':'clock'}>{c.ok?'Ready':'Pending'}</IconLabel></span></div>)}</div>}
export function EmptyState({title,children,icon='file'}:{title:string;children:ReactNode;icon?:string}){return <div className="empty-state"><h2><Glyph name={icon}/>{title}</h2><p>{children}</p></div>}
