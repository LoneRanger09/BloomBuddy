import React from 'react'
import FlowerIcon from './Illustrations'

export default function Header({onChangeView, view}){
  return (
    <header className="header container card">
      <div className="brand">
        <div className="logo illustration-floating" aria-hidden>
          <FlowerIcon className="logo-illustration" />
        </div>
        <div>
          <div style={{fontWeight:700}}>BloomBuddy</div>
          <div style={{fontSize:12,color:'#666'}}>Your gentle cycle & mood buddy</div>
        </div>
      </div>

      <nav className="tabs">
        <button className={`tab ${view==='tracker'?'active':''}`} onClick={()=>onChangeView && onChangeView('tracker')}>Tracker</button>
        <button className={`tab ${view==='mood'?'active':''}`} onClick={()=>onChangeView && onChangeView('mood')}>Mood</button>
        <button className={`tab ${view==='journal'?'active':''}`} onClick={()=>onChangeView && onChangeView('journal')}>Journal</button>
        <button className={`tab ${view==='tips'?'active':''}`} onClick={()=>onChangeView && onChangeView('tips')}>Tips</button>
      </nav>
    </header>
  )
}
