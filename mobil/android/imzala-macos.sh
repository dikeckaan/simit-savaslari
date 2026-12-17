#!/bin/bash
# Google Play yükleme anahtarı ve parolası Git'e girmez.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
klasor="$HOME/.android/simit-savaslari"
servis=com.kaandikec.simitsavaslari.upload
export SIMIT_ALIAS=simit-upload
export SIMIT_KEYSTORE="$klasor/upload.p12"
if [[ "${1:-}" == "--olustur" ]]; then
  if [[ -e "$SIMIT_KEYSTORE" ]] || security find-generic-password -a "$SIMIT_ALIAS" -s "$servis" >/dev/null 2>&1; then
    echo 'Anahtar veya parola zaten var. Üzerine yazılmadı.' >&2
    exit 1
  fi
  mkdir -p "$klasor"
  SIMIT_STORE_PASSWORD="$(openssl rand -hex 32)"
  export SIMIT_STORE_PASSWORD
  security add-generic-password -a "$SIMIT_ALIAS" -s "$servis" -w "$SIMIT_STORE_PASSWORD"
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$SIMIT_KEYSTORE" -alias "$SIMIT_ALIAS" \
    -keyalg RSA -keysize 3072 -validity 10000 -storetype PKCS12 -storepass:env SIMIT_STORE_PASSWORD \
    -keypass:env SIMIT_STORE_PASSWORD -dname 'CN=Simit Savaslari Upload'
else
  test -f "$SIMIT_KEYSTORE" || { echo 'Yükleme anahtarı bulunamadı.' >&2; exit 1; }
  SIMIT_STORE_PASSWORD="$(security find-generic-password -a "$SIMIT_ALIAS" -s "$servis" -w)"
  export SIMIT_STORE_PASSWORD
fi
export SIMIT_KEY_PASSWORD="$SIMIT_STORE_PASSWORD"
./gradlew --no-daemon assembleRelease bundleRelease
mkdir -p ../../cikti
cp app/build/outputs/bundle/release/app-release.aab ../../cikti/Simit-Savaslari.aab
cp app/build/outputs/apk/release/app-release.apk ../../cikti/Simit-Savaslari.apk
"$JAVA_HOME/bin/jarsigner" -verify ../../cikti/Simit-Savaslari.aab
