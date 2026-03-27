import { getBrandDefinitionById } from '../engine/equipment/brandDefinitions'

function RuntimeSummary({ runtime }) {
  return (
    <section style={{ marginTop: '24px' }}>
      <h2>角色摘要</h2>

      {runtime.map((unit) => {
        const baseEfficiency = Number(unit.energyEfficiency || 0)
        const equipmentBonus = Number(
          unit.resolvedEquipment?.energyEfficiencyBonus || 0,
        )
        const finalEfficiency = baseEfficiency + equipmentBonus

        const slot1Brand = getBrandDefinitionById(unit.equipmentSlots?.[1]) || null
        const slot2Brand = getBrandDefinitionById(unit.equipmentSlots?.[2]) || null
        const slot3Brand = getBrandDefinitionById(unit.equipmentSlots?.[3]) || null

        return (
          <div
            key={unit.id}
            style={{
              marginBottom: '12px',
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              background: '#ffffff',
              maxWidth: '520px',
            }}
          >
            <div><strong>{unit.name}</strong></div>
            <div>能量上限：{unit.maxEnergy}</div>
            <div>战斗结束能量：{unit.energy.toFixed(3)}</div>
            <div>累计溢出能量：{unit.overflowEnergy.toFixed(3)}</div>
            <div>事件日志条数：{unit.log.length}</div>
            <div>
              最终回能效率：{baseEfficiency} + {equipmentBonus} = {finalEfficiency}
            </div>
            <div>
              装备槽：
              1号位={slot1Brand?.name || '空'}，
              2号位={slot2Brand?.name || '空'}，
              3号位={slot3Brand?.name || '空'}
            </div>
            <div>
              已激活套装：
              {unit.resolvedEquipment?.activeSets?.length > 0
                ? unit.resolvedEquipment.activeSets
                    .map((activeSet) => activeSet.definition?.name || activeSet.setKey)
                    .join('、')
                : '无'}
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default RuntimeSummary