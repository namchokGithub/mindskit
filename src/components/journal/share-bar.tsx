import { Check, Link2, Share2 } from 'lucide-react'
import { useState } from 'react'
import { FaFacebook, FaLine, FaLinkedin, FaXTwitter } from 'react-icons/fa6'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

/**
 * Share links are plain URLs to each network's share page: no third-party scripts, nothing loads until clicked.
 * The native share sheet appears only where `navigator.share` exists (mostly mobile).
 */
function shareTargets(url: string, title: string) {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return [
    { name: 'X', icon: FaXTwitter, href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { name: 'Facebook', icon: FaFacebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: 'LinkedIn', icon: FaLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: 'LINE', icon: FaLine, href: `https://social-plugins.line.me/lineit/share?url=${u}` },
  ]
}

export function ShareBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)
  const url = window.location.href.split('#')[0]
  const canShare = typeof navigator.share === 'function'

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Link copied')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy the link.')
    }
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url })
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') return
      toast.error('Could not open the share sheet.')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-medium text-muted-foreground">Share</span>
      <Button type="button" size="sm" variant="outline" onClick={() => void copyLink()}>
        {copied ? <Check /> : <Link2 />}
        {copied ? 'Copied' : 'Copy link'}
      </Button>
      {canShare && (
        <Button type="button" size="sm" variant="outline" onClick={() => void nativeShare()}>
          <Share2 />
          Share…
        </Button>
      )}
      {shareTargets(url, title).map((target) => (
        <Button key={target.name} asChild size="icon-sm" variant="ghost">
          <a href={target.href} target="_blank" rel="noreferrer" aria-label={`Share on ${target.name}`} title={`Share on ${target.name}`}>
            <target.icon aria-hidden="true" />
          </a>
        </Button>
      ))}
    </div>
  )
}
