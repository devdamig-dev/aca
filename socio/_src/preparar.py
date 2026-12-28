"""Regenera las dos vistas de revisión. --aca RUTA genera directorios independientes."""
import argparse
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ALTA = 'https://www.aca.org.ar/aca/socios/asociacion/?id=323B3C'
PAGES = {
    'pauta': ('Siempre es mejor ser socio', 'https://promo.aca.org.ar/siempre-es-mejor-ser-socio/'),
    'ia': ('¿Por qué ser socio ACA?', 'https://www.aca.org.ar/promociones/por-que-ser-socio-aca/'),
}


def render(version, delivery):
    title, url = PAGES[version]
    html = (ROOT / '_src/landing.html').read_text(encoding='utf-8')
    for tag, keep in [('IA', version == 'ia'), ('ACA', delivery), ('PREVIEW', not delivery)]:
        marker = rf'^[ ]*<!-- {tag} -->\n(.*?)^[ ]*<!-- /{tag} -->\n'
        html = re.sub(marker, r'\1' if keep else '', html, flags=re.S|re.M)
    meta = [] if delivery else ['<meta name="robots" content="noindex,nofollow">']
    if delivery and version == 'pauta':
        meta.append('<meta name="robots" content="noindex,follow">')
    if not delivery and version == 'ia':
        meta.append('<base href="../">')
    for key, value in dict(version=version, titulo=title, canonical=url, asociacion=ALTA,
                           importe='' if delivery else '$XX.XXX',
                           metadatos='\n  '.join(meta)).items():
        html = html.replace('{{'+key+'}}', value)
    if '{{' in html or html.count('GTM-N66LS8') != (2 if delivery else 0):
        raise ValueError('Revisar la plantilla HTML y las etiquetas de medición')
    return re.sub(r'^[ ]+$', '', html, flags=re.M)


def export(target):
    if target:
        if ROOT in target.resolve().parents:
            raise ValueError("El directorio de entrega debe estar fuera del sitio")
        target.mkdir(parents=True, exist_ok=False)
    for version, (_, url) in PAGES.items():
        if target:
            directory = target / urlsplit(url).path.strip('/')
            (directory / 'js').mkdir(parents=True)
            shutil.copytree(ROOT / 'css', directory / 'css')
            shutil.copytree(ROOT / 'assets/v2', directory / 'assets/v2')
            shutil.copy2(ROOT / 'assets/benefit-autonomia-auto.png', directory / 'assets')
            shutil.copy2(ROOT / 'js/app.js', directory / 'js')
            if version == 'ia':
                shutil.copy2(ROOT / 'js/reviews.js', directory / 'js')
                shutil.copytree(ROOT / 'api', directory / 'api')
            else:
                for file in ['google-maps.svg', 'testimonials-mobile-bg.webp']:
                    (directory / 'assets/v2' / file).unlink()
        else:
            directory = ROOT / ('ia' if version == 'ia' else '')
            directory.mkdir(exist_ok=True)
        (directory / 'index.html').write_text(render(version, bool(target)), encoding='utf-8')
        print(directory / 'index.html')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--aca', type=Path, metavar='RUTA', help='Destino nuevo fuera del sitio')
    export(parser.parse_args().aca)
