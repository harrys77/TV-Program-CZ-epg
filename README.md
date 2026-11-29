# TV-Program-CZ-epg

Generátor českého televizního programu (XMLTV) pro aplikaci TV Program CZ.

- Zdroj: mujtvprogram.cz (m.tv.sms.cz je zatím nedostupný kvůli chybě TLS), stahuje nástroj [iptv-org/epg](https://github.com/iptv-org/epg).
- Spouští se 2× denně (GitHub Actions) a po změně workflow. Výsledek je v release `latest`:
  - https://github.com/harrys77/TV-Program-CZ-epg/releases/download/latest/guide.xml.gz
  - https://github.com/harrys77/TV-Program-CZ-epg/releases/download/latest/guide.xml
- Pro každou stanici se použije zdroj, který má víc pořadů.
- Data patří původním provozovatelům webů, používejte je jen pro osobní potřebu.
