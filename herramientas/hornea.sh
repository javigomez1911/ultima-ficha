#!/bin/bash
# Hornea y empaca las dos zonas. herramientas/hornea.sh [r]   (r = rápido)
O=recursos/z$1; mkdir -p $O publico/zonas; for z in ${2:-casino pueblo}; do (recursos/v/Scripts/python herramientas/mundo.py $z $O $1 > recursos/$z.log 2>&1; grep -E "Traceback|^[A-Z][a-z]+Error|puntos|luz media|ZONA" recursos/$z.log; node herramientas/empaca.mjs $O/$z.glb publico/zonas/$z.glb 512 | grep -v quantize; cp $O/${z}_*.webp $O/$z.json publico/zonas/) & done; wait
