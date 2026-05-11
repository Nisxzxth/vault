import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { pin } = await req.json()

    if (!pin || typeof pin !== 'string' || pin.length !== 6) {
      return NextResponse.json({ error: 'Invalid PIN format' }, { status: 400 })
    }

    const hash = process.env.VAULT_PIN_HASH

    // First-run: no hash set yet — return the hash for the user to save in .env.local
    if (!hash) {
      const newHash = await bcrypt.hash(pin, 12)
      console.log('\n🔐 FIRST RUN — Add this to your .env.local:\nVAULT_PIN_HASH=' + newHash + '\n')
      return NextResponse.json({ setup: true, hash: newHash })
    }

    const valid = await bcrypt.compare(pin, hash)
    if (!valid) {
      return NextResponse.json({ error: 'Incorrect PIN' }, { status: 401 })
    }

    await createSession()
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Auth error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
