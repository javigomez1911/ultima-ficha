#!/bin/bash
# Modelos ligeros para manejar, tres a la vez. herramientas/carros.sh [tipos]
mkdir -p recursos/coches; uno(){ recursos/v/Scripts/python herramientas/coches.py $1 recursos/coches/m_$1.glb m > recursos/coches/m_$1.log 2>&1 && node herramientas/empaca.mjs recursos/coches/m_$1.glb publico/zonas/m_$1.glb > /dev/null 2>&1; grep -h "^$1 cuerpo\|Error" recursos/coches/m_$1.log; }
for k in ${1:-troca muscle suv lujo super sedan pickup familiar deportivo}; do while [ $(jobs -rp | wc -l) -ge ${N:-3} ]; do sleep .5; done; uno $k & done; wait; ls -la publico/zonas/m_* | awk '{print $5,$9}'
