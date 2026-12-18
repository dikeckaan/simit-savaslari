#!/bin/bash
set -euo pipefail
umask 077
: "${RUNNER_TEMP:?}" "${IOS_DIST_P12:?}" "${IOS_DIST_PASSWORD:?}" "${IOS_DIST_PROFILE:?}"
[[ "${GITHUB_ACTIONS:-}" == true && "${SIGNING_RUNNER:-}" == github-hosted ]]
cd "$RUNNER_TEMP"
kc="$RUNNER_TEMP/simit.keychain-db"
pw=$(openssl rand -hex 32)
printf '%s' "$IOS_DIST_P12" | base64 -D > dist.p12
printf '%s' "$IOS_DIST_PROFILE" | base64 -D > dist.mobileprovision
security cms -D -i dist.mobileprovision > profile.plist
uuid=$(/usr/libexec/PlistBuddy -c 'Print :UUID' profile.plist)
app=$(/usr/libexec/PlistBuddy -c 'Print :Entitlements:application-identifier' profile.plist)
[[ "$app" == AQ2Y664A4Z.com.kaandikec.simitsavaslari ]]
[[ "$uuid" =~ ^[0-9a-fA-F-]{36}$ ]]
profiles="$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles"
mkdir -p "$profiles"
cp dist.mobileprovision "$profiles/$uuid.mobileprovision"
security create-keychain -p "$pw" "$kc"
security set-keychain-settings -lut 3600 "$kc"
security unlock-keychain -p "$pw" "$kc"
security import dist.p12 -k "$kc" -P "$IOS_DIST_PASSWORD" -T /usr/bin/codesign -T /usr/bin/security
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$pw" "$kc" >/dev/null
security list-keychains -d user -s "$kc" "$HOME/Library/Keychains/login.keychain-db"
security find-identity -v -p codesigning "$kc" | grep -q 'Apple Distribution: .*AQ2Y664A4Z'
echo "PROFILE_UUID=$uuid" >> "$GITHUB_ENV"
