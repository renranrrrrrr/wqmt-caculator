import NumericField from './NumericField'
import { BRAND_DEFINITIONS } from '../engine/equipment/brandDefinitions'

function CharacterEditor({ character, onChange, onDelete }) {
    function updateField(fieldName, value) {
        onChange({
        ...character,
        [fieldName]: value,
        })
    }

    const brandOptions = Object.values(BRAND_DEFINITIONS)

    function updateEquipmentSlot(slotKey, brandId) {
        onChange({
            ...character,
            equipmentSlots: {
                ...character.equipmentSlots,
                [slotKey]: brandId || null,
            },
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
            <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
            }}
            >
            <h2 style={{ margin: 0 }}>{character.name}</h2>

            <button
                type="button"
                onClick={onDelete}
                style={{
                padding: '6px 12px',
                border: '1px solid #dc2626',
                background: '#ffffff',
                color: '#dc2626',
                borderRadius: '6px',
                cursor: 'pointer',
                }}
            >
                删除角色
            </button>
            </div>

            <div style={{ marginTop: '16px', marginBottom: '12px' }}>
            <label>角色名</label>
            <br />
            <input
                type="text"
                value={character.name}
                onChange={(event) => updateField('name', event.target.value)}
                style={{ width: '200px' }}
            />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            <NumericField
                label="大招能量消耗"
                value={character.ultCost}
                min={0}
                onChange={(value) => updateField('ultCost', value)}
            />

            <NumericField
                label="大招积攒次数"
                value={character.ultStacks}
                min={1}
                onChange={(value) => updateField('ultStacks', value)}
            />

            <NumericField
                label="初始能量"
                value={character.initialEnergy}
                min={0}
                onChange={(value) => updateField('initialEnergy', value)}
            />

            <NumericField
                label="回能效率"
                value={character.energyEfficiency}
                min={0}
                step="0.01"
                onChange={(value) => updateField('energyEfficiency', value)}
            />

            <NumericField
                label="攻击力"
                value={character.attack}
                min={0}
                onChange={(value) => updateField('attack', value)}
            />

            <NumericField
                label="生命值"
                value={character.hp}
                min={0}
                onChange={(value) => updateField('hp', value)}
            />
            </div>

            <div
            style={{
                marginTop: '16px',
                paddingTop: '16px',
                borderTop: '1px solid #e5e7eb',
            }}
            >
            <h3>装备槽</h3>

                <div
                    style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(180px, 1fr))',
                    gap: '16px',
                    maxWidth: '720px',
                    }}
                >
                    {[1, 2, 3].map((slotKey) => {
                    const equippedBrandId = character.equipmentSlots?.[slotKey] || ''
                    const equippedBrand = equippedBrandId
                        ? BRAND_DEFINITIONS[equippedBrandId] || null
                        : null

                    const availableOptions = brandOptions.filter(
                        (brand) => brand.slot === slotKey,
                    )

                    return (
                        <div key={slotKey}>
                        <label>{slotKey}号位烙印</label>
                        <br />
                        <select
                            value={equippedBrandId}
                            onChange={(event) =>
                            updateEquipmentSlot(slotKey, event.target.value)
                            }
                            style={{ width: '100%' }}
                        >
                            <option value="">不装备</option>
                            {availableOptions.map((brand) => (
                            <option key={brand.id} value={brand.id}>
                                {brand.name}
                            </option>
                            ))}
                        </select>

                        {equippedBrand && (
                            <div style={{ marginTop: '8px', color: '#4b5563', fontSize: '14px' }}>
                                <div>套装：{equippedBrand.setKey || '无'}</div>
                                <div>说明：{equippedBrand.description || '无'}</div>
                            </div>
                        )}
                        </div>
                    )
                    })}
                </div>
            </div>
        </section>
    )
}

export default CharacterEditor