'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Camera, X, RefreshCw, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface BarcodeCameraDetectorProps {
  onDetect: (barcode: string) => void
  onClose: () => void
}

export function BarcodeCameraDetector({ onDetect, onClose }: BarcodeCameraDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [phase, setPhase] = useState<'camera' | 'preview' | 'loading'>('camera')
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        })
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
      } catch {
        setCameraError('No se pudo acceder a la cámara. Verificá que el sitio tiene permisos.')
      }
    }
    startCamera()
    return () => { streamRef.current?.getTracks().forEach((t) => t.stop()) }
  }, [])

  function capture() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth || 1920
    canvas.height = video.videoHeight || 1080
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    setCapturedImage(dataUrl)
    setPhase('preview')
  }

  async function retake() {
    setCapturedImage(null)
    setCameraError(null)
    setPhase('camera')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
    } catch {
      setCameraError('No se pudo reiniciar la cámara.')
    }
  }

  async function analyze() {
    if (!capturedImage) return
    setPhase('loading')
    try {
      const res = await fetch('/api/detect-barcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: capturedImage }),
      })
      if (!res.ok) throw new Error('Server error')
      const data = await res.json() as { barcode: string | null; confidence: string }
      if (!data.barcode) {
        toast.error('No se detectó ningún código de barras. Intentá con mejor iluminación o más cerca.')
        setPhase('preview')
        return
      }
      onDetect(data.barcode)
    } catch {
      toast.error('Error al detectar el código. Intentá de nuevo.')
      setPhase('preview')
    }
  }

  function handleClose() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-lg rounded-xl bg-card border border-border/60 overflow-hidden shadow-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {phase === 'camera' && 'Apuntá al código de barras'}
              {phase === 'preview' && 'Confirmá la foto'}
              {phase === 'loading' && 'Leyendo código...'}
            </span>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative bg-black" style={{ aspectRatio: '16/9' }}>
          {phase === 'camera' && (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-4/5 h-1/3 border-2 border-primary/70 rounded-lg" />
              </div>
            </>
          )}
          {(phase === 'preview' || phase === 'loading') && capturedImage && (
            <img src={capturedImage} alt="Código capturado" className="w-full h-full object-contain" />
          )}
          {phase === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-white font-medium">Detectando código con IA...</p>
            </div>
          )}
          {cameraError && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4">
              <p className="text-sm text-red-400 text-center">{cameraError}</p>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex items-center justify-center gap-3 p-4 bg-card">
          {phase === 'camera' && (
            <Button type="button" onClick={capture} disabled={!!cameraError} className="gap-2">
              <Camera className="h-4 w-4" />
              Tomar foto
            </Button>
          )}
          {phase === 'preview' && (
            <>
              <Button type="button" variant="outline" onClick={retake} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Repetir
              </Button>
              <Button type="button" onClick={analyze} className="gap-2">
                <Camera className="h-4 w-4" />
                Leer código
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
