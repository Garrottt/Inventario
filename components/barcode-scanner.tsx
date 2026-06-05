'use client'

import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import { Button } from '@/components/ui/button'
import { ScanLine, X } from 'lucide-react'

interface BarcodeScannerProps {
  onScan: (code: string) => void
  onClose: () => void
}

export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const controlsRef = useRef<IScannerControls | null>(null)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader()

    reader
      .decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
        if (result) {
          onScan(result.getText())
        }
      })
      .then((controls) => {
        controlsRef.current = controls
      })
      .catch(() => setError('No se pudo acceder a la cámara'))

    return () => {
      controlsRef.current?.stop()
    }
  }, [onScan])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="relative w-full max-w-sm rounded-xl overflow-hidden bg-black">
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-2 right-2 z-10 text-white hover:bg-white/20"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-white">
            <p className="text-sm text-red-400">{error}</p>
            <Button variant="outline" size="sm" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        ) : (
          <>
            <video ref={videoRef} className="w-full" />
            <div className="flex items-center justify-center gap-2 py-3 text-white text-sm">
              <ScanLine className="h-4 w-4 animate-pulse" />
              Apuntá al código de barras
            </div>
          </>
        )}
      </div>
    </div>
  )
}
