FROM python:3.11-slim

WORKDIR /app

# Copy backend
COPY backend/requirements.txt /app/backend/
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

COPY backend/ /app/backend/
COPY tracking/ /app/tracking/

WORKDIR /app/backend

# Initialize DB
RUN python seed_db.py

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "app:app"]
