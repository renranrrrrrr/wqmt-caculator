import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { FPS } from '../engine/constants'

function EnergyChart({
    chartData,
    lineNames,
    totalFrames,
    windowStartFrame,
    setWindowStartFrame,
    maxWindowStartFrame,
    windowSeconds,
    maxEnergyAxisValue,
    }) {

    const currentWindowStartSeconds = windowStartFrame / FPS

    function formatSliderLabel(seconds) {
        const wholeSeconds = Math.floor(seconds)
        const minutes = Math.floor(wholeSeconds / 60)
        const remainSeconds = wholeSeconds % 60
        return `${minutes}m${remainSeconds}s`
    }
    
    function buildSecondTicks(startFrame, totalFrames, windowSeconds) {
        const fps = FPS
        const endFrame = Math.min(totalFrames, startFrame + windowSeconds * fps)

        const firstWholeSecondFrame = Math.ceil(startFrame / fps) * fps
        const ticks = []

        for (
            let frame = firstWholeSecondFrame;
            frame <= endFrame;
            frame += fps
        ) {
            ticks.push(frame)
        }

        return ticks
    }

    function formatCountdownLabel(frame, totalFrames) {
        const fps = FPS
        const remainWholeSeconds = Math.round((totalFrames - frame) / fps)
        const minutes = Math.floor(remainWholeSeconds / 60)
        const seconds = remainWholeSeconds % 60
        return `${minutes}:${String(seconds).padStart(2, '0')}`
    }

    function buildYAxisTicks(maxEnergyAxisValue) {
        const ticks = []

        for (let value = 0; value < maxEnergyAxisValue; value += 5) {
            ticks.push(value)
        }

        return ticks
    }

    function formatCountdownWithFrame(frame, totalFrames) {
        const fps = FPS
        const remain = totalFrames - frame
        const minutes = Math.floor(remain / (fps * 60))
        const seconds = Math.floor((remain % (fps * 60)) / fps)
        const currentFrame = remain % fps
        return `${minutes}:${String(seconds).padStart(2, '0')}:${currentFrame}f`
    }

    return (
        <section style={{ marginTop: '24px' }}>
        <h2>实时能量变化曲线</h2>

        <div
            style={{
            width: '100%',
            maxWidth: '1100px',
            height: '520px',
            background: '#ffffff',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            padding: '12px',
            boxSizing: 'border-box',
            }}
        >
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                        dataKey="frame"
                        type="number"
                        domain={[
                            windowStartFrame,
                            Math.min(totalFrames, windowStartFrame + windowSeconds * FPS),
                        ]}
                        ticks={buildSecondTicks(windowStartFrame, totalFrames, windowSeconds)}
                        tickFormatter={(frame) => {
                            const fps = FPS
                            const leftSafeFrame = windowStartFrame + 0.5 * fps
                            const rightSafeFrame =
                            Math.min(totalFrames, windowStartFrame + windowSeconds * fps) - 0.5 * fps

                            if (frame < leftSafeFrame || frame > rightSafeFrame) {
                            return ''
                            }

                            const remainWholeSeconds = Math.round((totalFrames - frame) / fps)

                            if (remainWholeSeconds % 5 !== 0) {
                            return ''
                            }

                            return formatCountdownLabel(frame, totalFrames)
                        }}
                        interval={0}
                        minTickGap={0}
                    />
                    <YAxis
                        domain={[0, maxEnergyAxisValue]}
                        ticks={buildYAxisTicks(maxEnergyAxisValue)}
                    />
                    <Tooltip
                        labelFormatter={(frame) => formatCountdownWithFrame(frame, totalFrames)}
                    />
                    <Legend />
                    {lineNames.map((name) => (
                    <Line
                        key={name}
                        type="monotone"
                        dataKey={name}
                        dot={false}
                        strokeWidth={2}
                        isAnimationActive={false}
                        connectNulls
                    />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>

        <div style={{ maxWidth: '1100px', marginTop: '16px' }}>
            <div style={{ marginBottom: '8px', color: '#374151' }}>
            当前窗口起点：{formatSliderLabel(currentWindowStartSeconds)}
            </div>

            <input
            type="range"
            min={0}
            max={maxWindowStartFrame}
            step={1}
            value={windowStartFrame}
            onChange={(event) => setWindowStartFrame(Number(event.target.value))}
            style={{ width: '100%' }}
            />

            
        </div>
        </section>
    )
}

export default EnergyChart