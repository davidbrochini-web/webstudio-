'use client'

import { reportConversion, CONV_WHATSAPP } from '@/lib/dentista-joao-gtag'

// Link de WhatsApp em conteúdo (páginas de tratamento) que conta como a
// mesma conversão do botão flutuante no Google Ads.
export default function WhatsAppLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={() => reportConversion(CONV_WHATSAPP)}>
      {children}
    </a>
  )
}
