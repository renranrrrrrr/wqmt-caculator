function PlayerEditor({ player, onChange }) {
  function updateField(fieldName, value) {
    onChange({
      ...player,
      [fieldName]: value,
    })
  }

  return (
    <section
      style={{
        marginTop: '24px',
        padding: '16px',
        border: '1px solid #d1d5db',
        borderRadius: '8px',
        background: '#ffffff',
        maxWidth: '720px',
      }}
    >
      <h2 style={{ marginTop: 0 }}>权能卡</h2>

      <div style={{ marginBottom: '12px', color: '#4b5563' }}>
        <div>当前角色：局长</div>
        <div>初始权能值：3</div>
        <div>权能值上限：5</div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(220px, 1fr))',
          gap: '16px',
          maxWidth: '520px',
        }}
      >
        <div>
          <label>当前权能</label>
          <br />
          <select
            value={player.currentPowerType}
            onChange={(event) =>
              updateField('currentPowerType', event.target.value)
            }
            style={{ width: '100%' }}
          >
            <option value="empower">赋能</option>
            <option value="overlimit">超限</option>
            <option value="laststand">背水</option>
            <option value="other">其他</option>
          </select>
        </div>

        <div>
          <label>单次消耗权能值</label>
          <br />
          <select
            value={player.currentPowerCost}
            onChange={(event) =>
              updateField('currentPowerCost', Number(event.target.value))
            }
            style={{ width: '100%' }}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </div>
      </div>
    </section>
  )
}

export default PlayerEditor