#!/bin/sh
# This is the notice for the old Linux and macOS installer.
# It installs nothing because the Kedgr installer moved to the new site.
cat >&2 <<'NOTICE'
Berthy is now Kedgr (since v2.0.0). Nothing was installed.

Install Kedgr:
  curl -fsSL https://kedgr.pages.dev/install.sh | sh

Upgrading from Berthy: https://github.com/fredimachado/kedgr/releases/tag/v2.0.0
NOTICE
exit 1
