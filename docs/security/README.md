# Análise de vulnerabilidades

Ferramenta: **[Trivy](https://trivy.dev) v0.77.0**, executada localmente e automaticamente no CI (job `security` em [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)), que falha o pipeline se surgir qualquer vulnerabilidade HIGH ou CRITICAL com correção disponível.

## Resultado (28/12/2026)

| Escopo | O que é analisado | Vulnerabilidades | Secrets | Misconfigurations |
|---|---|---|---|---|
| Repositório ([relatório](./trivy-fs-report.txt)) | dependências (`package-lock.json`), secrets no código, `Dockerfile` | 0 | 0 | 0 |
| Imagem Docker ([relatório](./trivy-image-report.txt)) | pacotes do Alpine + `node_modules` da imagem final | 0 | 0 | — |

## O que foi corrigido

A primeira análise encontrou problemas que foram resolvidos antes da entrega:

| Achado | Onde | Correção |
|---|---|---|
| 3 HIGH, 6 MEDIUM, 3 LOW (`busybox`, ex.: CVE-2026-124747) | Alpine da imagem base | `apk upgrade` no estágio final do `Dockerfile` |
| 29 achados (23 HIGH) em `tar`, `glob`, `minimatch`, `promzard`... | npm embutido na imagem `node:24-alpine` | npm removido da imagem final (a API só usa `node dist/main.js`) |
| DS-0026 (LOW): falta `HEALTHCHECK` | `Dockerfile` | `HEALTHCHECK` adicionado |

Outras medidas: imagem final roda com usuário sem privilégios (`USER node`), GitHub Actions fixadas por SHA de commit e senhas guardadas com `scrypt` + salt.

## Como reproduzir

```bash
# repositório: dependências, secrets e Dockerfile
docker run --rm -v "$PWD:/src:ro" aquasec/trivy:0.77.0 fs --scanners vuln,secret,misconfig --skip-dirs node_modules,dist,coverage /src

# imagem Docker (depois de docker compose up --build)
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.77.0 image fiap-fase-1-tech-challenge-api
```
