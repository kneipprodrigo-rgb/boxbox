import sys
import base64, re
# fontes embutidas no próprio HTML: abrem até com o arquivo local (file://), onde o navegador bloqueia fonte externa
tema = re.sub(r"url\(fontes/([\w.-]+\.woff2)\)", lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open('fontes/' + m.group(1), 'rb').read()).decode() + ')', open('tema.css').read())
b = open('base.html').read().replace('/*TEMA*/', tema)
for k, f in [('PISTAS', 'pistas.js'), ('DADOS', 'dados.js'), ('MOTOR', 'motor.js'), ('CORRIDA', 'corrida.js'), ('PNEUSFDS', 'pneus.js'), ('GUIA', 'guia.js'), ('RADIO', 'radio.js'), ('AOVIVO', 'aovivo.js'), ('QUALI', 'quali.js'), ('TELAS', 'telas.js'), ('MARCA', 'marca.js'), ('CHEFES', 'chefes.js'), ('JOGO', 'jogo.js'), ('ACADEMIA', 'academia.js')]:
    b = b.replace(f'/*{k}*/', open(f).read())
open('index.html', 'w').write(b)
open('boxbox.html', 'w').write(b)  # cópia local usada nos testes (fora do git)
i = b.index('<script>') + 8; j = b.rindex('</script>'); open('/tmp/bb_check.js', 'w').write(b[i:j])
print('ok', len(b))
