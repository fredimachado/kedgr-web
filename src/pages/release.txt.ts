// The release-check workflow reads this to see which release is live.
import { SITE } from '../lib/site.ts';

export function GET() {
  return new Response(`${SITE.release}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
