#!/usr/bin/env bash

# Met à jour Digipad depuis la branche educlasse, reconstruit l'image et redémarre.
# Si le nouveau conteneur n'est pas "healthy", revient à l'image précédente.

set -uo pipefail

cd "$(dirname "$0")"

echo "=== $(date '+%Y-%m-%d %H:%M') ==="

# Garde-fou : sans COMPOSE_FILE, docker compose chargerait l'override de dev (localhost, COOKIE_SECURE=0)
if ! grep -q '^COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml$' .env 2>/dev/null; then
    echo "Echec : COMPOSE_FILE de production absent du .env"
    exit 1
fi

if ! git pull --ff-only origin educlasse; then
    echo "Echec du git pull"
    exit 1
fi

# Garder l'image actuelle en cas d'échec (absente au tout premier déploiement)
docker tag digipad:latest digipad:precedent 2>/dev/null

# Reconstruit avec la dernière image de base node, et récupère la dernière image redis
if ! docker compose build --pull; then
    echo "Echec du build"
    exit 1
fi
docker compose pull redis

docker compose up -d

# Attend le résultat du healthcheck (défini dans le Dockerfile : 20 s de démarrage, puis toutes les 30 s)
conteneur=$(docker compose ps -q app)
etat="starting"

for i in $(seq 1 36); do
    etat=$(docker inspect -f '{{.State.Health.Status}}' "$conteneur" 2>/dev/null)
    [ "$etat" = "healthy" ] || [ "$etat" = "unhealthy" ] && break
    sleep 5
done

# Retour à l'ancienne version si le conteneur n'est pas healthy
if [ "$etat" != "healthy" ]; then
    echo "Echec : conteneur '${etat:-introuvable}', retour à la version précédente"
    if docker tag digipad:precedent digipad:latest 2>/dev/null; then
        docker compose up -d --no-build app
    else
        echo "Aucune image précédente (premier déploiement ?)"
    fi
    exit 1
fi

docker image prune -f
echo "OK"
