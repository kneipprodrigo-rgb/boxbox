import sys
b = open('base.html').read()
for k, f in [('PISTAS', 'pistas.js'), ('DADOS', 'dados.js'), ('MOTOR', 'motor.js'), ('CORRIDA', 'corrida.js'), ('PNEUSFDS', 'pneus.js'), ('GUIA', 'guia.js'), ('RADIO', 'radio.js'), ('AOVIVO', 'aovivo.js'), ('QUALI', 'quali.js'), ('TELAS', 'telas.js'), ('MARCA', 'marca.js')]:
    b = b.replace(f'/*{k}*/', open(f).read())
open('index.html', 'w').write(b)
open('boxbox.html', 'w').write(b)  # cópia local usada nos testes (fora do git)
i = b.index('<script>') + 8; j = b.rindex('</script>'); open('/tmp/bb_check.js', 'w').write(b[i:j])
print('ok', len(b))
