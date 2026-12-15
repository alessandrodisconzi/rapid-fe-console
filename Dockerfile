FROM httpd:2.4
EXPOSE 80
COPY ./dist /usr/local/apache2/htdocs/
COPY ./httpd.conf /usr/local/apache2/conf/