'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Camera, X, RefreshCw, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export interface DetectedProduct {
  name: string
  description: string
  category_suggestion: string
  barcode: string | null
}

interface ProductCameraDetectorProps {
  onDetect: (product: DetectedProduct) => void
  onClose: () => void
}

export function ProductCameraDetector({ onDetect, onClose }: ProductCameraDetectorProps) {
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
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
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
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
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
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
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
      const res = await fetch('/api/detect-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: capturedImage }),
      })
      if (!res.ok) throw new Error('Server error')
      const data = await res.json() as DetectedProduct
      onDetect(data)
    } catch {
      toast.error('No se pudo detectar el producto. Intentá de nuevo.')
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
              {phase === 'camera' && 'Apuntá al producto'}
              {phase === 'preview' && 'Confirmá la foto'}
              {phase === 'loading' && 'Analizando...'}
            </span>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative bg-black" style={{ aspectRatio: '16/9' }}>
          {phase === 'camera' && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          )}
          {(phase === 'preview' || phase === 'loading') && capturedImage && (
            <img
              src={capturedImage}
              alt="Producto capturado"
              className="w-full h-full object-contain"
            />
          )}
          {phase === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-white font-medium">Detectando producto con IA...</p>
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
                Detectar producto
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
