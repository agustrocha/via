import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '12px',
        fontFamily: 'var(--ff-ui)',
        color: 'var(--text-muted)',
      }}
    >
      <span style={{ fontFamily: 'var(--ff-mono)', fontSize: '48px', fontWeight: 600, color: 'var(--text-dim)' }}>
        404
      </span>
      <p style={{ margin: 0, fontSize: '14px' }}>Página no encontrada</p>
      <Link
        href="/dashboard"
        style={{
          marginTop: '8px',
          fontSize: '12.5px',
          color: 'var(--accent-text)',
          textDecoration: 'none',
          padding: '6px 12px',
          border: '1px solid var(--line)',
          borderRadius: '6px',
        }}
      >
        Volver al dashboard
      </Link>
    </div>
  )
}
