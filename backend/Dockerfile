FROM python:3.12-slim-trixie AS builder
WORKDIR /build
COPY pyproject.toml ./
COPY app ./app
# Install only project dependencies into an environment without packaging tools.
RUN python -m venv --without-pip /opt/venv && \
    python -m pip --python /opt/venv install --no-cache-dir . && \
    python -m pip --python /opt/venv check

FROM python:3.12-slim-trixie AS runtime
ENV PATH="/opt/venv/bin:$PATH" PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
# The base image also ships pip and its bundled copies of build dependencies.
# All installs happen in the builder. Keep the runtime free of installers.
RUN apt-get update && apt-get upgrade -y && rm -rf /var/lib/apt/lists/* && \
    python -m pip uninstall -y pip && \
    rm -rf /usr/local/lib/python3.12/ensurepip && \
    useradd --create-home --uid 10001 appuser
COPY --from=builder /opt/venv /opt/venv
COPY pyproject.toml alembic.ini ./
COPY app ./app
COPY scripts ./scripts
COPY alembic ./alembic
USER appuser
RUN python -c "import app.main, alembic, psycopg, redis"
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=3)"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
