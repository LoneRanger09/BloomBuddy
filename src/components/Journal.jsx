import React, {useState} from 'react'

export default function Journal({data, setData}){
  const [text, setText] = useState('')

  function save(){
    if(!text) return
    const entry = {text, created: Date.now()}
    setData(d=>({...d, notes:[...(d.notes||[]), entry]}))
    setText('')
  }

  return (
    <section>
      <div className="card">
        <h3>Private notes</h3>
        <div style={{fontSize:12,color:'#666'}}>Your secrets stay with you. Notes stored locally.</div>
        <textarea rows={6} value={text} onChange={e=>setText(e.target.value)} placeholder="Write something gentle..." />
        <div style={{marginTop:8}}><button className="btn" onClick={save}>Save note</button></div>
      </div>

      <div className="card">
        <h3>Recent notes</h3>
        {(data.notes||[]).slice().reverse().map((n,i)=> (
          <div key={i} style={{padding:'8px 0',borderBottom:'1px dashed rgba(0,0,0,0.05)'}}>
            <div style={{fontSize:13}}>{n.text}</div>
            <div style={{fontSize:12,color:'#666'}}>{new Date(n.created).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
