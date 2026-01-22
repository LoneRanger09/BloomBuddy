import React, { useEffect, useState } from 'react'
import BottomNav from '../components/BottomNav'
import { checkAndUnlockBadge } from "../utils/gamification";

const JOURNALS_KEY = 'bloombuddy_journals_v1'
const PIN_KEY = 'bloombuddy_pin_v1'

export default function Comfort(){
  const [title, setTitle] = useState('')
  const [entry, setEntry] = useState('')
  const [currentSticker, setCurrentSticker] = useState(null)
  const [saved, setSaved] = useState(false)
  const [journals, setJournals] = useState([])

  const STICKERS = ["😭", "😡", "😴", "🌸", "🌟", "🐱", "💖", "🧸", "🍪", "☕", "🌧️", "🌈"];
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOURNALS_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) setJournals(parsed)
    } catch (e) {
      setJournals([])
    }
  }, [])

  const persistJournals = (next) => {
    setJournals(next)
    try {
      window.localStorage.setItem(JOURNALS_KEY, JSON.stringify(next))
    } catch (e) {
      // ignore storage errors
    }
  }

  const handleSave = () => {
    if (!entry.trim()) {
      setSaved(false)
      return
    }
    try {
      window.localStorage.setItem('bloombuddy_journal_last', entry)
    } catch (e) {
      // ignore storage errors, still show saved message
    }

    const now = new Date()

    if (editingId != null) {
      const next = journals.map(j =>
        j.id === editingId ? { ...j, title, text: entry, sticker: currentSticker, updatedAt: now.toISOString() } : j
      )
      persistJournals(next)
      setEditingId(null)
    } else {
      const journalEntry = {
        id: Date.now(),
        title: title || '',
        text: entry,
        sticker: currentSticker,
        createdAt: now.toISOString(),
        locked: false,
      }
      const next = Array.isArray(journals) ? [...journals, journalEntry] : [journalEntry]
      persistJournals(next)
    }

    // clear inputs after saving
    setTitle('')
    setEntry('')
    setCurrentSticker(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 20000)

    const b = checkAndUnlockBadge("journal", { hasSticker: !!currentSticker, text: entry });
    if (b) alert(`New Badge Unlocked: ${b.emoji} ${b.title}\n${b.desc}`);
  }

  const handleEdit = (journal) => {
    if (journal.locked) {
      // require PIN to edit locked entries
      try {
        const storedPin = window.localStorage.getItem(PIN_KEY)
        if (!storedPin) {
          window.alert('Set an app PIN in Privacy before locking or editing locked entries.')
          return
        }
        const entered = window.prompt('Enter your PIN to edit this journal')
        if (!entered || entered.trim() !== storedPin) {
          window.alert('PIN incorrect.')
          return
        }
      } catch (e) {
        return
      }
    }
    setEntry(journal.text || '')
    setTitle(journal.title || '')
    setCurrentSticker(journal.sticker || null)
    setEditingId(journal.id)
  }

  const handleDelete = (id) => {
    const ok = window.confirm('Delete this journal entry?')
    if (!ok) return
    persistJournals(journals.filter(j => j.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setEntry('')
    }
  }

  const handleToggleLock = (id) => {
    const target = journals.find(j => j.id === id)
    if (!target) return

    if (!target.locked) {
      // lock: ensure a PIN exists
      try {
        const storedPin = window.localStorage.getItem(PIN_KEY)
        if (!storedPin) {
          window.alert('Set an app PIN in Privacy first to lock journals.')
          return
        }
      } catch (e) {
        return
      }
    } else {
      // unlock: require correct PIN
      try {
        const storedPin = window.localStorage.getItem(PIN_KEY)
        if (!storedPin) {
          window.alert('No app PIN set.')
          return
        }
        const entered = window.prompt('Enter your PIN to unlock this journal')
        if (!entered || entered.trim() !== storedPin) {
          window.alert('PIN incorrect.')
          return
        }
      } catch (e) {
        return
      }
    }

    const next = journals.map(j =>
      j.id === id ? { ...j, locked: !j.locked } : j
    )
    persistJournals(next)
  }

  const filteredJournals = journals.filter(j => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    const titleText = (j.title || '').toLowerCase()
    const text = (j.text || '').toLowerCase()
    const created = j.createdAt ? new Date(j.createdAt).toLocaleString().toLowerCase() : ''
    return text.includes(term) || titleText.includes(term) || created.includes(term)
  })

  return (
    <div className="journal-page">
      <div className="journal-page-inner">
        <header className="journal-page-header">
          <div className="journal-page-title-wrap">
            <span className="journal-page-emoji">🐱</span>
            <h2 className="journal-page-title">Journal</h2>
            <span className="journal-page-flower">🌸</span>
          </div>
          <span className="journal-page-lock">🔒</span>
        </header>

        <div className="journal-page-card">
          <p className="journal-page-prompt">Write anything you’d like...</p>
          <div className="journal-page-lines" aria-hidden="true" />
          <input
            className="journal-page-title-input"
            type="text"
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="journal-page-textarea"
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
          />
          
          <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {STICKERS.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setCurrentSticker(s === currentSticker ? null : s)}
                style={{
                  background: currentSticker === s ? '#ffe9d1' : 'transparent',
                  border: currentSticker === s ? '2px solid #ffb7b2' : '1px dashed #ddd',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  fontSize: '18px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <span className="journal-page-pen">🖊️</span>
          <span className="journal-page-corner-deco">💗 🌸</span>
        </div>

        <button
          type="button"
          className="journal-page-save-btn"
          onClick={handleSave}
        >
          <span className="journal-page-save-heart">💗</span>
          <span>{editingId != null ? 'Update' : 'Save'}</span>
        </button>

        {saved && (
          <p className="journal-page-saved">Saved 💕</p>
        )}

        <div className="journal-page-list-wrap">
          <input
            type="text"
            className="journal-page-search"
            placeholder="Search your journals..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />

          <div className="journal-page-list">
            {filteredJournals.map((j) => {
              const created = j.createdAt ? new Date(j.createdAt) : null
              return (
                <article key={j.id} className="journal-page-list-item">
                  <div className="journal-page-list-main">
                    <span className="journal-page-list-heart">{j.sticker || '💗'}</span>
                    <div className="journal-page-list-text">
                      <p className="journal-page-list-title">{j.title || 'Untitled note'}</p>
                      {j.locked && (
                        <p className="journal-page-list-preview">Locked entry 🔒</p>
                      )}
                    </div>
                  </div>
                  <div className="journal-page-list-actions">
                    <button
                      type="button"
                      className="journal-page-list-btn"
                      onClick={() => handleEdit(j)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="journal-page-list-btn journal-page-list-btn-danger"
                      onClick={() => handleDelete(j.id)}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      className="journal-page-list-btn"
                      onClick={() => handleToggleLock(j.id)}
                    >
                      {j.locked ? 'Unlock' : 'Lock'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  )
}
