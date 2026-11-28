# Sicherheit

**Stand:** Entwurf 0.0.1, **nicht von Menschen sicherheitsgeprüft**, nicht auf npm, nicht getaggt.

## Eine Schwachstelle melden

Bitte nicht als öffentliches Issue, sondern über „Report a vulnerability“ im Reiter _Security_ dieses Repositories
oder per E-Mail an die Adresse in `LICENSE_COMMERCIAL.md`.

## Was die Bibliothek leistet und was nicht

- Sie schreibt beim Bauen eine Content-Security-Policy in eine fertige HTML-Datei und prüft eine solche Datei.
- Sie liest das HTML mit eigenen, engen Regeln, **nicht** mit einem vollständigen HTML-Parser. Sie ist für die Ausgabe
  des eigenen Builds gedacht, nicht als Filter für fremdes HTML.
- Die Wirkung hängt am Browser; ob eine App zur Laufzeit ohne Verstöße läuft, muss sie selbst prüfen.
- Ein Meta-Tag kann `frame-ancestors` und `report-uri` nicht setzen.
