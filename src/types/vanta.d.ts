declare module 'vanta/dist/vanta.fog.min' {
  export interface VantaEffect {
    destroy: () => void
    animationLoop: () => void
    req?: number
    renderer?: {
      setPixelRatio: (ratio: number) => void
      domElement: HTMLCanvasElement
    }
  }

  const createFog: (options: Record<string, unknown>) => VantaEffect
  export default createFog
}
