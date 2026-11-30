import { notFound } from 'next/navigation'
import { connection } from 'next/server'

export const metadata = { robots: { follow: false, index: false } }

export default async function ErrorTestPage(): Promise<never> {
    await connection()
    if (process.env.GLITCHTIP_TEST_ROUTE !== '1') notFound()
    throw new Error('GlitchTip test error: deliberate, raised by /error-test')
}
