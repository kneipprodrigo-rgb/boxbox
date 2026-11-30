import sys
b = open('base.html').read()
for k, f in [('PISTAS', 'pistas.js'), ('DADOS', 'dados.js'), ('MOTOR', 'motor.js'), ('CORRIDA', 'corrida.js'), ('RADIO', 'radio.js'), ('AOVIVO', 'aovivo.js'), ('QUALI', 'quali.js'), ('TELAS', 'telas.js')]:
    b = b.replace(f'/*{k}*/', open(f).read())
open('boxbox.html', 'w').write(b)
i = b.index('<script>') + 8; j = b.rindex('</script>'); open('/tmp/bb_check.js', 'w').write(b[i:j])
print('ok', len(b))
