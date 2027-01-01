# Build arguments
ARG PHP_VERSION=8.5.13
ARG COMPOSER_VERSION=2.11.4
ARG PIE_VERSION=1.6.0
ARG NODE_VERSION=26.13.1

# PIE executable
FROM ghcr.io/php/pie:${PIE_VERSION}-bin AS pie

# Node.js binaries and npm
FROM node:${NODE_VERSION}-trixie-slim AS node

# Composer
FROM composer:${COMPOSER_VERSION} AS composer

# PHP + Apache
FROM php:${PHP_VERSION}-apache-trixie

ARG MONGODB_EXTENSION_VERSION=2.5.11

# Copy Node.js and npm from the Node image
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules

# Point npm and npx to their installed CLI entrypoints
RUN ln -sf /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -sf /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Copy Composer and PIE
COPY --from=composer /usr/bin/composer /usr/local/bin/composer
COPY --from=pie /pie /usr/local/bin/pie

# Create the Laravel group and user
RUN groupadd --gid 1000 laravel && \
    useradd --uid 1000 \
        --gid laravel \
        --create-home \
        --shell /bin/bash \
        laravel

# Apache should execute application requests as Laravel.
# Keep the container's main process as root, so Apache can start normally.
ENV APACHE_RUN_USER=laravel \
    APACHE_RUN_GROUP=laravel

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
    && a2enmod rewrite \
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

# Configure application directory
RUN mkdir -p /var/www/html && \
    chown laravel:laravel /var/www/html

# Configure Apache
COPY ./docker/apache/000-default.conf \
    /etc/apache2/sites-available/000-default.conf

# Configure PHP upload limits
COPY ./docker/php/uploads.ini \
    /usr/local/etc/php/conf.d/zz-uploads.ini

WORKDIR /var/www/html
