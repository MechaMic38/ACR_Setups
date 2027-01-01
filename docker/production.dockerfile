# Build arguments
ARG PHP_VERSION=8.5.13
ARG COMPOSER_VERSION=2.11.4
ARG PIE_VERSION=1.6.0
ARG NODE_VERSION=26.13.1
ARG MONGODB_EXTENSION_VERSION=2.5.11

# PIE executable
FROM ghcr.io/php/pie:${PIE_VERSION}-bin AS pie

# Node.js and npm
FROM node:${NODE_VERSION}-trixie-slim AS node

# Composer
FROM composer:${COMPOSER_VERSION} AS composer

# Stage 1: PHP runtime and extensions.
FROM php:${PHP_VERSION}-apache-trixie AS base

ARG MONGODB_EXTENSION_VERSION

# Copy PIE.
COPY --from=pie /pie /usr/local/bin/pie

# Install system dependencies and PHP extensions
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        libbz2-dev \
        libfreetype6-dev \
        libgmp-dev \
        libicu-dev \
        libjpeg62-turbo-dev \
        libpng-dev \
        libssl-dev \
        libtool \
        libxml2-dev \
        libzip-dev \
        pkg-config \
        unzip \
        zlib1g-dev \
    && docker-php-ext-configure gd \
        --with-freetype \
        --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" \
        bcmath \
        bz2 \
        gd \
        gmp \
        intl \
        soap \
        zip \
    && pie install "mongodb/mongodb-extension:${MONGODB_EXTENSION_VERSION}" \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# Validate the PHP extensions required by Laravel and MongoDB
RUN php -r '\
    $required = [\
        "ctype", "curl", "dom", "fileinfo", "filter", "hash",\
        "mbstring", "openssl", "pcre", "pdo", "session",\
        "tokenizer", "xml", "mongodb"\
    ];\
    $missing = array_filter($required,\
        static fn ($ext) => ! extension_loaded($ext)\
    );\
    if ($missing) {\
        fwrite(STDERR, "Missing PHP extensions: " . implode(", ", $missing) . PHP_EOL);\
        exit(1);\
    }\
'

# Stage 2: Install dependencies and build frontend assets.
FROM base AS build

# Copy Node.js and npm.
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules

RUN ln -sf /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -sf /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Copy Composer.
COPY --from=composer /usr/bin/composer /usr/local/bin/composer

WORKDIR /var/www/html

# Copy application source code.
COPY src/ ./

# Provide build-time environment defaults for Laravel.
COPY src/.env.example .env

# Install production PHP dependencies.
RUN composer install \
    --no-dev \
    --prefer-dist \
    --no-interaction \
    --no-progress \
    --optimize-autoloader

# Install frontend dependencies and compile assets.
RUN npm ci \
    && npm run build

# Stage 3: Production application image.
FROM base AS production

WORKDIR /var/www/html

# Copy application source code.
COPY src/ ./

# Copy installed PHP dependencies.
COPY --from=build /var/www/html/vendor/ ./vendor/

# Copy Composer-generated package manifests.
COPY --from=build /var/www/html/bootstrap/cache/ ./bootstrap/cache/

# Copy compiled frontend assets.
COPY --from=build /var/www/html/public/build/ ./public/build/

# Configure Apache.
COPY docker/apache/000-default.conf \
    /etc/apache2/sites-available/000-default.conf

# Configure PHP upload limits.
COPY docker/php/uploads.ini \
    /usr/local/etc/php/conf.d/zz-uploads.ini

# Configure Apache to listen on Render's default HTTP port.
RUN sed -ri 's/^Listen 80$/Listen 10000/' /etc/apache2/ports.conf \
    && sed -ri 's/<VirtualHost \*:80>/<VirtualHost *:10000>/' \
        /etc/apache2/sites-available/000-default.conf

# Prepare writable Laravel directories and public storage.
RUN mkdir -p \
        storage/app/public \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && ln -s ../storage/app/public public/storage \
    && chown -R www-data:www-data storage bootstrap/cache

# Production defaults.
ENV APP_ENV=production \
    APP_DEBUG=false

EXPOSE 10000

CMD ["apache2-foreground"]
