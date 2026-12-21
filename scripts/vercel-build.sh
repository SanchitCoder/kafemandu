#!/bin/sh
# Vercel build entry point (see vercel.json).
#
# Production deploys run the normal `npm run build`, so the sample-content guard still BLOCKS them
# until every `sample: true` entry in src/content has been replaced with real content.
#
# Preview/development deploys (any branch other than the production branch, or pull requests) are
# review builds: they may ship sample content, show the "Sample content" ribbons, and use the
# deployment's own URL for canonical links, sitemap and OG images unless NEXT_PUBLIC_SITE_URL is set.
set -e
if [ "$VERCEL_ENV" != "production" ]; then
  echo "[vercel-build] $VERCEL_ENV deploy: allowing sample content"
  export ALLOW_SAMPLE_CONTENT=true
  export NEXT_PUBLIC_SHOW_SAMPLE_BADGE=true
  if [ -z "$NEXT_PUBLIC_SITE_URL" ] && [ -n "$VERCEL_URL" ]; then
    export NEXT_PUBLIC_SITE_URL="https://$VERCEL_URL"
  fi
else
  echo "[vercel-build] production deploy: sample-content guard is enforced"
fi
exec npm run build
