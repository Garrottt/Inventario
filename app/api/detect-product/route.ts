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
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: image, detail: 'low' },
            },
            {
              type: 'text',
              text: `Analizá esta imagen de un producto para un sistema de inventario de tienda.
Respondé SOLAMENTE con un JSON válido con esta estructura exacta:
{
  "name": "nombre del producto (breve y preciso, ej: 'Bicicleta Mountain Bike 26\\"')",
  "description": "descripción corta con características relevantes: marca, modelo, color, tamaño, material, etc.",
  "category_suggestion": "categoría sugerida (ej: Bicicletas, Juguetes, Electrónica, Ropa, Herramientas, Alimentos, etc.)",
  "barcode": "número exacto del código de barras si es visible y legible en la imagen, o null si no hay ninguno visible"
}
Si no podés identificar claramente el producto, usá valores genéricos pero razonables.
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

    const result = JSON.parse(jsonMatch[0]) as {
      name: string
      description: string
      category_suggestion: string
      barcode: string | null
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('detect-product error:', error)
    return NextResponse.json({ error: 'Error processing image' }, { status: 500 })
  }
}
