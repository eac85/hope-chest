#!/bin/sh
set -eu

if ! command -v java >/dev/null 2>&1; then
  echo "Java is not installed in this Railway build." >&2
  exit 1
fi

# Maven uses JAVA_HOME when it is set, and otherwise java on PATH.
# Nix JDKs often leave JAVA_HOME empty, so point it at the JDK that is installed.
if [ -z "${JAVA_HOME:-}" ] || [ ! -x "${JAVA_HOME}/bin/java" ]; then
  JAVA_HOME=$(java -XshowSettings:properties -version 2>&1 | awk -F'= ' '/^[[:space:]]*java.home = / { print $2; exit }')
  export JAVA_HOME
fi

if [ ! -x "${JAVA_HOME}/bin/java" ]; then
  echo "JAVA_HOME is set to \"$JAVA_HOME\", but java is missing there." >&2
  exit 1
fi

export PATH="$JAVA_HOME/bin:$PATH"
chmod +x api/mvnw
cd api
./mvnw -DskipTests package
