import React, { useEffect, useState } from 'react'
import BottomNav from '../components/BottomNav'
import TeddyHug from '../components/TeddyHug'
import { getRandomHugMessage } from '../utils/hugs'

const APP_DATA_KEY = 'bloombuddy_data_v1'
const JOURNAL_KEY = 'bloombuddy_journal_last'
const JOURNALS_KEY = 'bloombuddy_journals_v1'
const PIN_KEY = 'bloombuddy_pin_v1'
const LAST_MOOD_KEY = 'bloombuddy_last_mood_v1'
const MOOD_HISTORY_KEY = 'bloombuddy_moods_v1'
const PERIOD_STORAGE_KEY = 'bloombuddy_period_v1'
const CYCLES_KEY = 'bloombuddy_cycles_v1'

export default function Privacy(){
  const [hasPin, setHasPin] = useState(false)
  const [pinStatus, setPinStatus] = useState('')
  const [deleteStatus, setDeleteStatus] = useState('')
  const [hugMessage, setHugMessage] = useState('')
  const [showTeddy, setShowTeddy] = useState(false)
  const [journals, setJournals] = useState([])

  useEffect(() => {
    try{
      const storedPin = window.localStorage.getItem(PIN_KEY)
      setHasPin(!!storedPin)
    }catch(e){
      setHasPin(false)
    }

    try{
      const rawJournals = window.localStorage.getItem(JOURNALS_KEY)
      if(rawJournals){
        const parsed = JSON.parse(rawJournals)
        if(Array.isArray(parsed)){
          setJournals(parsed)
        }
      }
    }catch(e){
      setJournals([])
    }
  }, [])

  function showTimedMessage(setter, message){
    setter(message)
    setTimeout(() => setter(''), 8000)
  }

  function handleSetPin(){
    let first
    try{
      first = window.prompt('Set a 4-digit PIN. Only you will know this.')
    }catch(e){
      return
    }

    if(!first){
      return
    }

    const trimmed = first.trim()
    if(!/^\d{4}$/.test(trimmed)){
      window.alert('Please choose a simple 4-digit PIN (numbers only).')
      return
    }

    let confirmPin
    try{
      confirmPin = window.prompt('Confirm your PIN')
    }catch(e){
      return
    }

    if(trimmed !== (confirmPin || '').trim()){
      window.alert('PINs did not match. Please try again.')
      return
    }

    try{
      window.localStorage.setItem(PIN_KEY, trimmed)
      setHasPin(true)
      showTimedMessage(setPinStatus, 'App lock is on. Only you know the PIN 💜')
    }catch(e){
      window.alert('Could not save PIN on this device.')
    }
  }

  function handleDeleteData(){
    const ok = window.confirm('Delete all BloomBuddy data on this device? This includes your cycles, moods, and last journal entry.')
    if(!ok) return

    try{
      window.localStorage.removeItem(APP_DATA_KEY)
      window.localStorage.removeItem(JOURNAL_KEY)
      window.localStorage.removeItem(JOURNALS_KEY)
      window.localStorage.removeItem(PIN_KEY)
      setHasPin(false)
      setJournals([])
      showTimedMessage(setDeleteStatus, 'All data removed 🌷')
    }catch(e){
      window.alert('Could not fully delete data on this device.')
    }
  }

  function handleDownloadJournal(journal){
    try{
      const created = journal.createdAt ? new Date(journal.createdAt) : new Date()
      const fileName = `bloombuddy-journal-${created.toISOString().slice(0,10)}.txt`
      const content = `BloomBuddy Journal Entry\nDate: ${created.toLocaleString()}\n\n${journal.text || ''}`
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }catch(e){
      window.alert('Could not download this journal on this device.')
    }
  }

  function handleDeleteJournal(id){
    const ok = window.confirm('Delete this journal entry?')
    if(!ok) return

    setJournals(prev => {
      const next = prev.filter(j => j.id !== id)
      try{
        window.localStorage.setItem(JOURNALS_KEY, JSON.stringify(next))
      }catch(e){
        // ignore, in-memory state is still updated
      }
      return next
    })
  }

  function handleHug(){
    setHugMessage(getRandomHugMessage())
    setShowTeddy(true)
    setTimeout(() => {
      setHugMessage('')
      setShowTeddy(false)
    }, 6000)
  }

  return (
    <div className="privacy-page">
      <div className="privacy-inner">
        <header className="privacy-header">
          <h1 className="privacy-title">Privacy</h1>
          <p className="privacy-subtitle">
            Your secrets stay with you
            <span className="privacy-sub-heart">💜</span>
          </p>
        </header>

        <section className="privacy-card">
          <div className="privacy-card-main">
            <div className="privacy-card-icon-wrap">
              <span className="privacy-card-icon">🔒</span>
            </div>
            <div className="privacy-card-text">
              <p className="privacy-card-title">App Lock (PIN)</p>
              <p className="privacy-card-desc">
                {hasPin
                  ? 'PIN is set. Only you can open BloomBuddy.'
                  : 'Set a simple PIN so others can\'t open your notes.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="privacy-primary-btn"
            onClick={handleSetPin}
          >
            {hasPin ? 'Change PIN' : 'Set PIN'}
          </button>
        </section>

        {pinStatus && (
          <p className="privacy-inline-message">{pinStatus}</p>
        )}

        <section className="privacy-card">
          <div className="privacy-card-main">
            <div className="privacy-card-icon-wrap">
              <span className="privacy-card-icon">🗂️</span>
            </div>
            <div className="privacy-card-text">
              <p className="privacy-card-title">Delete My Data</p>
              <p className="privacy-card-desc">
                Remove period, mood, and last journal data from this device.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="privacy-danger-btn"
            onClick={handleDeleteData}
          >
            Delete
          </button>
        </section>

        {deleteStatus && (
          <div className="privacy-chip">
            <span className="privacy-chip-heart">💗</span>
            <span>{deleteStatus}</span>
          </div>
        )}

        {journals.length > 0 && (
          <section className="privacy-journal-section">
            <h2 className="privacy-journal-title">Saved Journals</h2>
            <div className="privacy-journal-list">
              {journals.map((journal, index) => {
                const created = journal.createdAt ? new Date(journal.createdAt) : null
                const dateLabel = created ? created.toLocaleString() : 'Saved entry'
                return (
                  <article key={journal.id} className="privacy-journal-item">
                    <div className="privacy-journal-main">
                      <span className="privacy-journal-heart">💗</span>
                      <div className="privacy-journal-text">
                        <p className="privacy-journal-date">{dateLabel}</p>
                        <p className="privacy-journal-preview">Journal {index + 1}</p>
                      </div>
                    </div>
                    <div className="privacy-journal-actions">
                      <button
                        type="button"
                        className="privacy-journal-download-btn"
                        onClick={() => handleDownloadJournal(journal)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="privacy-journal-delete-btn"
                        onClick={() => handleDeleteJournal(journal.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <section className="privacy-hug-card">
          <div className="privacy-hug-text">
            <p className="privacy-hug-title">Privacy</p>
            <p>You're doing your best.</p>
            <p>Every body is different, and that’s okay 💗</p>
          </div>
          <div className="privacy-hug-side">
            <span className="privacy-hug-emoji">🧸</span>
          </div>
        </section>

        {hugMessage && (
          <p className="privacy-hug-message">{hugMessage}</p>
        )}

        <TeddyHug
          visible={showTeddy}
          onClose={() => setShowTeddy(false)}
          message={hugMessage}
        />

        <BottomNav />
      </div>
    </div>
  )
}
