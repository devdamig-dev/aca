"""Regenera las dos vistas de revisión. --aca RUTA genera directorios independientes."""
import argparse
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ALTA = 'https://www.aca.org.ar/aca/socios/asociacion/?id=323B3C'
ALTA_50 = 'https://www.aca.org.ar/aca/socios/asociacion/?id=3539'
PAGES = {
    'pauta': ('Siempre es mejor ser socio', 'https://promo.aca.org.ar/siempre-es-mejor-ser-socio/'),
    'ia': ('¿Por qué ser socio ACA?', 'https://www.aca.org.ar/promociones/por-que-ser-socio-aca/'),
}


def secciones(html, version, delivery):
    for tag, keep in [('IA', version == 'ia'), ('PAUTA', version == 'pauta'),
                      ('ACA', delivery), ('PREVIEW', not delivery),
                      ('GTM', False), ('SEGUNDA', True)]:
        marker = rf'^[ ]*<!-- {tag} -->\n(.*?)^[ ]*<!-- /{tag} -->\n'
        if delivery and tag in ('GTM', 'SEGUNDA'):
            condition = '!$pruebas' if tag == 'GTM' else '$mostrar50'
            repl = f'<?php if ({condition}): ?>\n' + r'\1' + '<?php endif; ?>\n'
        else:
            repl = r'\1' if keep else ''
        html = re.sub(marker, repl, html, flags=re.S|re.M)
    return html


def literal_php(value):
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"


def render(version, delivery):
    title, url = PAGES[version]
    src = ROOT / '_src'
    html = secciones((src / 'landing.html').read_text(encoding='utf-8'), version, delivery)
    meta = ['<meta name="robots" content="noindex,nofollow">']
    if version == 'ia' and not delivery:
        meta.append('<base href="../">')
    valores = dict(version=version, titulo=title, canonical=url, asociacion=ALTA,
                   asociacion50=ALTA_50, moto='$XX.XXX', auto='$XX.XXX',
                   paso_promo='Elegí la promoción que más te convenga.',
                   ocultar_resenas=' hidden data-ejemplos', formulario=' data-prueba')
    config = ''
    if delivery:
        meta = ['<?php if ($pruebas): ?><meta name="robots" content="noindex,nofollow"><?php endif; ?>']
        if version == 'pauta':
            meta = ["""<meta name="robots" content="<?= $pruebas ? 'noindex,nofollow' : 'noindex,follow' ?>">"""]
        config = secciones((src / 'config.php.in').read_text(encoding='utf-8'), version, True)
        config = config.replace('{{asociacion}}', ALTA).replace('{{asociacion50}}', ALTA_50)
        globos = re.findall(r'data-aca="(globo-[a-z]+)">(.*?)</strong>', html)
        if len(globos) != 6:
            raise ValueError("Se esperaban seis globos de beneficios")
        for key, value in globos:
            html = html.replace(f'data-aca="{key}">{value}</strong>',
                                f"""data-aca="{key}"><?= $texto('{key}') ?></strong>""")
        config = config.replace('{{globos}}', '\n        '.join(f"'{key}' => {literal_php(value)}," for key, value in globos))
        html = secciones((src / 'inicio.php.in').read_text(encoding='utf-8'), version, True) + html
        valores.update(asociacion='<?= $esc($alta25) ?>', asociacion50='<?= $esc($alta50) ?>',
                       paso_promo="""<?= $mostrar50 ? 'Elegí la promoción que más te convenga.' : 'Seleccioná la promoción para asociarte.' ?>""",
                       ocultar_resenas="""<?= $mostrarResenas ? '' : ' hidden' ?>""",
                       formulario="""<?php if ($pruebas): ?> data-prueba<?php elseif ($mostrarFormulario): ?> action="<?= $esc($receptor) ?>"<?php else: ?> hidden<?php endif; ?>""")
        for vehiculo in ('moto', 'auto'):
            valores[vehiculo] = f"""<?= $texto('cuota-{vehiculo}') ?: ($pruebas ? '$XX.XXX' : '') ?>"""
    valores['metadatos'] = '\n  '.join(meta)
    for key, value in valores.items():
        html = html.replace('{{'+key+'}}', value)
    if ('{{' in html + config or html.count('GTM-N66LS8') != (2 if delivery else 0)
            or (not delivery and '<?' in html)):
        raise ValueError('Revisar la plantilla y las etiquetas de medición')
    return re.sub(r'^[ ]+$', '', html, flags=re.M), config


def export(target):
    if target:
        if ROOT in target.resolve().parents:
            raise ValueError("El directorio de entrega debe estar fuera del sitio")
        target.mkdir(parents=True, exist_ok=False)
        shutil.copy2(ROOT / '_src/LEEME.txt', target)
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
        html, config = render(version, bool(target))
        if target:
            (directory / 'config.php').write_text(config, encoding='utf-8')
        index = directory / ('index.php' if target else 'index.html')
        index.write_text(html, encoding='utf-8')
        print(index)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--aca', type=Path, metavar='RUTA', help='Destino nuevo fuera del sitio')
    export(parser.parse_args().aca)
