import React from 'react'

const TIPS = [
  "Take a warm bath and breathe slowly.",
  "Carry a small comfort item (soft scarf, flower).",
  "Try gentle stretching for 5 minutes.",
  "Sip warm herbal tea and rest when you can.",
  "Write one thing you're grateful for today."
]

export default function Tips(){
  return (
    <div className="card">
      <h3>Gentle daily tips</h3>
      <ul>
        {TIPS.map((t,i)=> <li key={i} style={{marginBottom:8}}>{t}</li>)}
      </ul>
    </div>
  )
}
