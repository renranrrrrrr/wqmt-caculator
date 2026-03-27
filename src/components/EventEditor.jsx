import { FPS } from '../engine/constants'

function EventEditor({
  events,
  characters,
  player,
  totalSeconds,
  parseErrors,
  onAddEvent,
  onChangeEvent,
  onDeleteEvent,
}) {
  const characterOptions = [
    { id: player.id, name: player.name },
    ...characters.map((character) => ({
      id: character.id,
      name: character.name,
    })),
  ]

  const targetOptions = characters.map((character) => ({
    id: character.id,
    name: character.name,
  }))

  const maxMinutes = Math.floor(totalSeconds / 60)

  return (
    <section style={{ marginTop: '24px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          maxWidth: '960px',
        }}
      >
        <h2 style={{ margin: 0 }}>事件指令</h2>

        <button
          type="button"
          onClick={onAddEvent}
          disabled={characters.length === 0}
          style={{
            padding: '8px 14px',
            border: '1px solid #2563eb',
            background: characters.length === 0 ? '#d1d5db' : '#2563eb',
            color: '#ffffff',
            borderRadius: '6px',
            cursor: characters.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          添加事件
        </button>
      </div>

      <div style={{ marginTop: '8px', color: '#4b5563' }}>
        事件会自动排序：从上到下按时间倒序显示。
      </div>

      {parseErrors.length > 0 && (
        <div
          style={{
            marginTop: '12px',
            padding: '12px',
            border: '1px solid #dc2626',
            borderRadius: '8px',
            background: '#fef2f2',
            color: '#b91c1c',
            maxWidth: '960px',
          }}
        >
          <strong>解析错误</strong>
          {parseErrors.map((error) => (
            <div key={error}>{error}</div>
          ))}
        </div>
      )}

      {events.length === 0 && (
        <div style={{ marginTop: '16px', color: '#6b7280' }}>
          当前没有事件，请点击“添加事件”。
        </div>
      )}

      {events.map((eventItem) => {
        const showGainValue = eventItem.eventType === 'gain'
        const showPowerTarget =
          eventItem.eventType === 'power' &&
          player.currentPowerType === 'empower'

        const showAddPowerValue = eventItem.eventType === 'addPower'

        return (
          <div
            key={eventItem.id}
            style={{
              marginTop: '16px',
              padding: '16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              background: '#ffffff',
              maxWidth: '960px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <strong>事件卡</strong>

              <button
                type="button"
                onClick={() => onDeleteEvent(eventItem.id)}
                style={{
                  padding: '6px 12px',
                  border: '1px solid #dc2626',
                  background: '#ffffff',
                  color: '#dc2626',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                删除事件
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(160px, 1fr))',
                gap: '12px',
                maxWidth: '960px',
              }}
            >
              <div>
                <label>分钟</label>
                <br />
                <input
                  type="number"
                  min="0"
                  max={maxMinutes}
                  value={eventItem.minute}
                  onChange={(event) =>
                    onChangeEvent({
                      ...eventItem,
                      minute: Number(event.target.value),
                    })
                  }
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label>秒</label>
                <br />
                <select
                  value={eventItem.second}
                  onChange={(event) =>
                    onChangeEvent({
                      ...eventItem,
                      second: Number(event.target.value),
                    })
                  }
                  style={{ width: '100%' }}
                >
                  {Array.from({ length: 60 }, (_, index) => index).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>帧</label>
                <br />
                <select
                  value={eventItem.frame}
                  onChange={(event) =>
                    onChangeEvent({
                      ...eventItem,
                      frame: Number(event.target.value),
                    })
                  }
                  style={{ width: '100%' }}
                >
                  {Array.from({ length: FPS }, (_, index) => index).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>角色</label>
                <br />
                <select
                  value={eventItem.actorId}
                  onChange={(event) =>
                    onChangeEvent({
                      ...eventItem,
                      actorId: event.target.value,
                    })
                  }
                  style={{ width: '100%' }}
                >
                  {characterOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>事件类型</label>
                <br />
                <select
                  value={eventItem.eventType}
                  onChange={(event) => {
                    const nextType = event.target.value

                    onChangeEvent({
                      ...eventItem,
                      eventType: nextType,
                      actorId:
                        nextType === 'power' || nextType === 'addPower'
                          ? player.id
                          : eventItem.actorId === player.id
                            ? characters[0]?.id || ''
                            : eventItem.actorId,
                    })
                  }}
                  style={{ width: '100%' }}
                >
                  <option value="ult">释放大招</option>
                  <option value="gain">获得能量</option>
                  <option value="power">使用权能</option>
                  <option value="addPower">增加权能</option>
                </select>
              </div>

              {showGainValue && (
                <div>
                  <label>获得能量值</label>
                  <br />
                  <input
                    type="number"
                    value={eventItem.value}
                    onChange={(event) =>
                      onChangeEvent({
                        ...eventItem,
                        value: Number(event.target.value),
                      })
                    }
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {showAddPowerValue && (
                <div>
                  <label>增加权能值</label>
                  <br />
                  <select
                    value={eventItem.value}
                    onChange={(event) =>
                      onChangeEvent({
                        ...eventItem,
                        value: Number(event.target.value),
                      })
                    }
                    style={{ width: '100%' }}
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>
              )}

              {showPowerTarget && (
                <div>
                  <label>赋能目标</label>
                  <br />
                  <select
                    value={eventItem.targetId}
                    onChange={(event) =>
                      onChangeEvent({
                        ...eventItem,
                        targetId: event.target.value,
                      })
                    }
                    style={{ width: '100%' }}
                  >
                    {targetOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default EventEditor