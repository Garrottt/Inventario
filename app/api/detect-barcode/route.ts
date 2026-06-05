import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json() as { image?: string }

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: image, detail: 'high' },
            },
            {
              type: 'text',
              text: `Leé el código de barras en esta imagen y devolvé SOLAMENTE un JSON válido:
{
  "barcode": "los dígitos exactos del código de barras",
  "confidence": "high" | "low"
}
Si no hay código de barras visible o legible, devolvé:
{
  "barcode": null,
  "confidence": "low"
}
No incluyas texto antes ni después del JSON.`,
            },
          ],
        },
      ],
    })

    const text = response.choices[0]?.message?.content?.trim()
    if (!text) {
      return NextResponse.json({ error: 'No response from model' }, { status: 500 })
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Invalid response format' }, { status: 500 })
    }

    const result = JSON.parse(jsonMatch[0]) as { barcode: string | null; confidence: string }
    return NextResponse.json(result)
  } catch (error) {
    console.error('detect-barcode error:', error)
    return NextResponse.json({ error: 'Error processing image' }, { status: 500 })
  }
}
