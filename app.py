import os
from flask import Flask, render_template, jsonify

app = Flask(__name__)
BASE = os.path.dirname(os.path.abspath(__file__))

# =====================================================================
# ZONAS EDITABLES
# =====================================================================

# (a) FECHA DE INICIO de la relación (formato AAAA-MM-DD HH:MM, hora local)
FECHA_INICIO = "2026-04-03 00:00"

# (b) TÍTULO principal del encabezado
TITULO = "Feliz 8 meses de novios mi amor"

# (c) CANCIÓN: pon el archivo en static/musica/ y escribe su nombre aquí.
#     Si lo dejas vacío (""), se usa el primer .mp3/.wav/.ogg/.m4a que haya.
CANCION = "cancion.mp3"

# (d) MENSAJES bonitos (aparecen flotando en la galaxia)
MENSAJES = [
    "Eres la estrella más brillante de mi universo.",
    "Contigo cada día es una aventura nueva y hermosa.",
    "Gracias por hacerme tan feliz estos 8 meses.",
    "Tu sonrisa ilumina todo mi mundo, mi amor.",
    "Si pudiera elegir mil veces, te elegiría mil veces.",
    "Eres mi lugar favorito en todo el universo.",
    "Mi corazón gira alrededor de ti.",
    "Te amo más que a todas las estrellas juntas.",
]

# (d) TEXTO opcional para cada foto (clave = nombre del archivo en static/fotos/).
#     Si una foto no está aquí, se le asigna uno de los MENSAJES de arriba.
TEXTOS_FOTOS = {
    # "foto1.jpg": "Nuestra primera cita, el día que todo empezó.",
}

# =====================================================================

def listar(carpeta, exts):
    ruta = os.path.join(BASE, "static", carpeta)
    if not os.path.isdir(ruta):
        return []
    return sorted(f for f in os.listdir(ruta) if f.lower().endswith(exts))

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/datos")
def datos():
    fotos = listar("fotos", (".jpg", ".jpeg", ".png", ".webp", ".gif"))
    canciones = listar("musica", (".mp3", ".wav", ".ogg", ".m4a"))
    cancion = CANCION if CANCION in canciones else (canciones[0] if canciones else None)
    return jsonify({
        "fecha": FECHA_INICIO.replace(" ", "T"),
        "titulo": TITULO,
        "cancion": f"/static/musica/{cancion}" if cancion else None,
        "mensajes": MENSAJES,
        "fotos": [
            {"src": f"/static/fotos/{f}",
             "texto": TEXTOS_FOTOS.get(f, MENSAJES[i % len(MENSAJES)])}
            for i, f in enumerate(fotos)
        ],
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
