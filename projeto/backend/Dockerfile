FROM php:8.3-fpm

# ARG user
# ARG uid

RUN apt-get update && apt-get install -y \
    git \
    curl \
    libzip-dev \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip

# Clear cache(optional)
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip

# install composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# RUN useradd -u $uid -ms /bin/bash -g www-data $user

COPY . /var/www
COPY ./.env.local-docker /var/www/.env

# COPY --chown=$user:www-data . /var/www
RUN chmod -R 777 /var/www
RUN chmod -R ugo+rw /var/www

# USER $user

EXPOSE 9000

CMD ["./run.sh"]