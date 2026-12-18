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
            <p><b>Before Exchange Date:</b> Chat remains open for Secret Santas and recipients.</p>
            <p><b>On Exchange Date:</b> Participants celebrate and exchange their gifts.</p>
            <p><b>After Exchange Date:</b> The game automatically closes, and chats become read-only.</p>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-red" onClick={() => setOpen(false)}>Got it</button>
          </div>
        </Modal>
      )}
    </>
  )
}