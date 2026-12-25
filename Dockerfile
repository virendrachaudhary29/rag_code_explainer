FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt requirements-local.txt ./
ARG REQUIREMENTS=requirements-local.txt
RUN pip install --no-cache-dir -r "$REQUIREMENTS"
COPY . .
RUN DJANGO_DEBUG=true python manage.py collectstatic --noinput
EXPOSE 8000
CMD ["sh","-c","python manage.py migrate --noinput && gunicorn --bind 0.0.0.0:${PORT:-8000} --workers 1 --timeout 120 rag_code_explainer.wsgi:application"]
