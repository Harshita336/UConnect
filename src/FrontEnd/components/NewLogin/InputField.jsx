import './InputField.css'

function InputField({ 
  label, 
  type = 'text', 
  placeholder, 
  value, 
  onChange, 
  icon, 
  error,
  maxLength,
  autoFocus = false
}) {
  return (
    <div className="input-field">
      <label className="input-label">{label}</label>
      <div className={`input-wrapper ${error ? 'input-error' : ''}`}>
        {icon && <span className="input-icon">{icon}</span>}
        <input
          type={type}
          className="input-control"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          maxLength={maxLength}
          autoFocus={autoFocus}
        />
      </div>
      {error && (
        <div className="error-message">
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}
    </div>
  )
}

export default InputField
