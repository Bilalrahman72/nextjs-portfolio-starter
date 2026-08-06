import { useState } from 'react'

export default function ProposalGenerator() {
  const [jobPosting, setJobPosting] = useState('')
  const [proposal, setProposal] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleGenerate(e) {
    e.preventDefault()
    if (!jobPosting.trim()) return
    setLoading(true)
    setError('')
    setProposal('')
    setCopied(false)
    try {
      const res = await fetch('/api/generate-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobPosting })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setProposal(data.proposal)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(proposal)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ marginTop: '2rem' }}>
      <form onSubmit={handleGenerate}>
        <textarea
          value={jobPosting}
          onChange={(e) => setJobPosting(e.target.value)}
          placeholder="Paste a job posting or client brief here..."
          rows={10}
          style={{
            width: '100%',
            padding: '0.75rem',
            fontFamily: 'inherit',
            fontSize: '1rem',
            boxSizing: 'border-box'
          }}
        />
        <button
          type="submit"
          disabled={loading || !jobPosting.trim()}
          style={{ marginTop: '0.75rem', padding: '0.5rem 1rem', fontSize: '1rem' }}
        >
          {loading ? 'Generating…' : 'Generate proposal'}
        </button>
      </form>

      {error && <p style={{ color: 'crimson', marginTop: '1rem' }}>{error}</p>}

      {proposal && (
        <div style={{ marginTop: '1.5rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <strong>Draft proposal</strong>
            <button onClick={handleCopy} type="button">
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              fontFamily: 'inherit',
              marginTop: '0.5rem',
              padding: '1rem',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          >
            {proposal}
          </pre>
        </div>
      )}
    </div>
  )
}
