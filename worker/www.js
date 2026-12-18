// www.sorianacion.com -> sorianacion.com (misma ruta y parámetros).
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:'; url.hostname = 'sorianacion.com';
    return Response.redirect(url.href, 301);
  },
};
