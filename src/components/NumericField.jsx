function NumericField({ label, value, onChange, min, max, step = 'any' }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <label>{label}</label>
      <br />
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ width: '160px' }}
      />
    </div>
  )
}

export default NumericField