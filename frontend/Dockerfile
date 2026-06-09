FROM nginx:alpine

# Kopirame nginx nastroikata
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Kopirame statichnite failove v direktoriqta na nginx
COPY index.html style.css app.js /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
