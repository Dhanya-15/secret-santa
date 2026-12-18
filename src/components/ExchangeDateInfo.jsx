import { useState } from 'react'
import Modal from './Modal'
import { ICONS } from './AuthShell'

// Small (i) button that opens a card explaining what the exchange date does.
export default function ExchangeDateInfo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="info-btn" onClick={() => setOpen(true)} aria-label="What is the exchange date?" title="What is the exchange date?">
        {ICONS.info}
      </button>
      {open && (
        <Modal title="About the exchange date" titleId="xd-title" onClose={() => setOpen(false)}>
          <div className="info-body">
            <p><b>What it is.</b> The day your group swaps gifts. Everyone in the room sees it, and it is shown on each person's reveal card.</p>
            <p><b>How it affects messages.</b> Anonymous messages stay open for the whole exchange day. From the next day onward, messaging is switched off for everyone, including the host. This is enforced on the server, not just in the app.</p>
            <p><b>After it passes.</b> Everyone can still open and read their earlier conversations, but nobody can send new messages.</p>
            <p><b>Good to know.</b> The date is required. The day is counted in the room's time zone (India time by default). You can change it in Room settings until the game starts, so pick a day that leaves enough time to chat.</p>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-red" onClick={() => setOpen(false)}>Got it</button>
          </div>
        </Modal>
      )}
    </>
  )
}