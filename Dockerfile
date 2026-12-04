
# 1. Start with Python 3.13
FROM python:3.13-slim

# 2. Set the working directory inside the container
WORKDIR /app

# 3. Configure Python
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app/src

# 4. Copy project configuration
COPY pyproject.toml README.md ./

# 5. Copy application source code
COPY src ./src

# 6. Install the Python application and dependencies
RUN python -m pip install --no-cache-dir --upgrade pip \
    && python -m pip install --no-cache-dir .

# 7. Document the application port
EXPOSE 8000

# 8. Start the FastAPI application
CMD ["python", "-m", "uvicorn", "restaurante.main:app", "--host", "0.0.0.0", "--port", "8000"]
