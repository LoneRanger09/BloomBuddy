import React, {useState} from 'react'

const EMOJIS = ['😊','🙂','😕','😔','😭','😡','😴','😍']

export default function MoodPicker({data, setData}){
  const [note, setNote] = useState('')

  function pickMood(e){
    const entry = {emoji:e, note, created: Date.now()}
    setData(d=>({...d, moods:[...(d.moods||[]), entry]}))
    setNote('')
  }

  return (
    <section>
      <div className="card">
        <h3>How are you feeling?</h3>
        <div className="emoji-grid">
          {EMOJIS.map(e=> <button key={e} className="emoji-btn" onClick={()=>pickMood(e)}>{e}</button>)}
        </div>
        <label style={{marginTop:8}}>Optional note</label>
        <textarea rows={3} value={note} onChange={e=>setNote(e.target.value)} />
      </div>

      <div className="card">
        <h3>Recent moods</h3>
        {(data.moods||[]).slice().reverse().map((m, i)=> (
          <div key={i} style={{padding:'8px 0',borderBottom:'1px dashed rgba(0,0,0,0.05)'}}>
            <div style={{fontSize:20}}>{m.emoji} <span style={{fontSize:12,color:'#666',marginLeft:8}}>{new Date(m.created).toLocaleString()}</span></div>
            {m.note && <div style={{fontSize:13,color:'#444'}}>{m.note}</div>}
          </div>
        ))}
      </div>
    </section>
  )
}
