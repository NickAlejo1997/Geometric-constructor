# Constructor Geométrico

Aplicación web interactiva para construir y explorar polígonos convexos de 3 a 12 lados. Ingresa la longitud de cada lado y observa cómo se actualizan el dibujo, el perímetro y los ángulos.

## ¿Para qué sirve?

- **Aprender geometría.** Identifica los vértices y compara los ángulos interiores y exteriores de una misma figura.
- **Comprobar medidas.** Calcula el perímetro y verifica si las longitudes introducidas permiten cerrar un polígono.
- **Preparar material para clases o informes.** Ajusta el zoom, el fondo o el tema del lienzo y descarga la figura como PNG.

## Cómo ejecutar el proyecto

Solo necesitas un navegador con JavaScript habilitado. El proyecto está hecho con HTML, CSS y JavaScript, sin dependencias ni pasos de compilación.

### Abrir directamente

1. Descarga el repositorio con **Code → Download ZIP** y descomprime el archivo. Si prefieres usar Git, ejecuta estos comandos.

   ```bash
   git clone https://github.com/NickAlejo1997/Geometric-constructor.git constructor-geometrico
   cd constructor-geometrico
   ```

2. Abre `index.html` en el navegador.

### Ejecutar con un servidor local (opcional)

Si tienes Python 3, ejecuta el siguiente comando desde la carpeta que contiene `index.html`.

```bash
python -m http.server --bind 127.0.0.1 8000
```

Abre la [aplicación en tu navegador](http://127.0.0.1:8000/) y usa `Ctrl+C` en la terminal para detener el servidor.

## Ejemplo de uso

1. Selecciona **6 lados** y escribe `cm` como unidad.
2. Ingresa `50`, `40`, `40`, `20`, `40` y `60` en el orden de los lados. El perímetro será **250 cm** y la suma de los ángulos interiores será **720°**.
3. Alterna entre **Interior** y **Exterior** para comparar las mediciones. Puedes cambiar el fondo, acercar la figura con **+** o descargarla con **⇩**.

El lado más largo debe medir menos que la suma de los demás para que la figura pueda cerrarse. La aplicación usa un modelo cíclico, con los vértices sobre una circunferencia.

## Capturas

### Vista interior

El hexágono del ejemplo muestra las longitudes, los vértices y los ángulos interiores sobre un fondo punteado.

![Vista interior del hexágono de ejemplo, con un perímetro de 250 cm y una suma de ángulos interiores de 720 grados.](./Interior.png)

### Vista exterior

Para el mismo hexágono, el dibujo indica el ángulo reflejo (`360° − ángulo interior`) y la tabla inferior muestra el ángulo de giro (`180° − ángulo interior`).

![Vista exterior del mismo hexágono, con arcos reflejos fuera de la figura y ángulos de giro en la tabla inferior.](./Exterior.png)

## Estructura del proyecto

| Archivo | Función |
| --- | --- |
| `index.html` | Interfaz del formulario, área de dibujo y panel de resultados. |
| `style.css` | Estilos de la interfaz, temas y fondos del lienzo. |
| `script.js` | Cálculos geométricos, dibujo en SVG, controles y descarga en PNG. |
| `Interior.png` y `Exterior.png` | Capturas de las dos vistas que se muestran en esta guía. |
