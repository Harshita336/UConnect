import './Button.css'

function Button({ text, onClick, loading = false, disabled = false, fullWidth = false }) {
  return (
    <button
      className={`custom-button ${fullWidth ? 'full-width' : ''} ${loading ? 'loading' : ''}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <span className="spinner"></span>
          <span>Processing...</span>
        </>
      ) : (
        text
      )}
    </button>
  )
}

export default Button
