ARG PYTHON_VERSION=3.13

FROM python:${PYTHON_VERSION}-alpine

WORKDIR /usr/src/local/sonar

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

COPY ./docker/sonar/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY ./docker/sonar/ping.py .

ENTRYPOINT ["python"]
CMD ["ping.py"]
