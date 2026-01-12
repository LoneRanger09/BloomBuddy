import React, {useState} from 'react'

export default function Tracker({data, setData}){
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  function addCycle(){
    if(!start) return
    const entry = {start, end: end||start, created: Date.now()}
    setData(d=>({...d, cycles:[...(d.cycles||[]), entry]}))
    setStart(''); setEnd('')
  }

  return (
    <section>
      <div className="card">
        <h3>Log Period</h3>
        <label>Start date</label>
        <input type="date" value={start} onChange={e=>setStart(e.target.value)} />
        <label>End date (optional)</label>
        <input type="date" value={end} onChange={e=>setEnd(e.target.value)} />
        <div style={{marginTop:10}}>
          <button className="btn" onClick={addCycle}>Add period</button>
        </div>
      </div>

      <div className="card">
        <h3>Recent cycles</h3>
        {(data.cycles||[]).slice().reverse().map((c, i)=> (
          <div key={i} style={{padding:'8px 0',borderBottom:'1px dashed rgba(0,0,0,0.05)'}}>
            <div style={{fontWeight:600}}>{c.start} → {c.end}</div>
            <div style={{fontSize:12,color:'#666'}}>{new Date(c.created).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
