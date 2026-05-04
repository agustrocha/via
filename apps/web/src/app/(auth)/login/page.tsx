import { LoginForm } from './LoginForm'

export default function LoginPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '360px',
          background: 'var(--bg-elev)',
          border: '1px solid var(--line)',
          borderRadius: '12px',
          padding: '32px',
          boxShadow: 'var(--shadow-2)',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              background: 'var(--text)',
              color: 'var(--bg)',
              borderRadius: '7px',
              display: 'grid',
              placeItems: 'center',
              fontFamily: 'var(--ff-mono)',
              fontSize: '13px',
              fontWeight: 700,
            }}
          >
            VO
          </div>
          <span
            style={{
              fontWeight: 600,
              fontSize: '14px',
              letterSpacing: '-0.01em',
              color: 'var(--text)',
            }}
          >
            viaOperations
          </span>
        </div>

        <h1
          style={{
            margin: '0 0 4px',
            fontSize: '18px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: 'var(--text)',
          }}
        >
          Iniciar sesión
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
          Accede a la plataforma de operaciones
        </p>

        <LoginForm />
      </div>
    </div>
  )
}
