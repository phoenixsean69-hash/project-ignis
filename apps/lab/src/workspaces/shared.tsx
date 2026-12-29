import type { ReactNode } from 'react';
import type { InputCheck } from '../workspace-model';
export function Glyph({name}:{name:string}){return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><use href={`#nexus-${name}`}/></svg>}
export function WorkspaceHeading({title,description,children}:{title:string;description:string;children?:ReactNode}){return <div className="ws-heading"><div><h1>{title}</h1><p>{description}</p></div>{children}</div>}
export function CheckList({checks}:{checks:InputCheck[]}){return <div className="check-list">{checks.map(c=><div className="check-item" key={c.label}><div><strong>{c.label}</strong><p className="hint">{c.explanation}</p></div><span className={c.ok?'check-pass':'check-pending'}>{c.ok?'Ready':'Pending'}</span></div>)}</div>}
export function EmptyState({title,children}:{title:string;children:ReactNode}){return <div className="empty-state"><h2>{title}</h2><p>{children}</p></div>}
