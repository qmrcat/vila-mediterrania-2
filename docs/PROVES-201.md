# Comprovacions de la compilació 201

## Referència

El 14 de desembre de 2026 es va importar una instantània de la publicació 100, format 66, API 1, commit `d878b3d92cc2b156d7cc146f4ffca6cf00775c2b`. El primer commit local és `82d050a`. Les dues comprovacions de mods van passar. De les 57 proves de Node, 55 van passar i dues suposaven que el catàleg compartit era buit. Es conserven els dos dissenys publicats. Les proves comproven els identificadors i el contingut que retorna el servidor sota el subdirectori nou.

## Rendiment

[Comparació visual interactiva](comparacio/index.html) · [Vila del carrer](comparacio/carrer-del-mar.json)

Mateix ordinador, Chromium sense finestra, WebGL 2 per ANGLE/Vulkan SwiftShader, 960 × 680, escala de píxel 1, ombres activades, llum 35, angles 0,62 i 0,97 radians. Les captures generals fan servir escala 18 i les de detall, 10. Les fotografies provenen dels dos motors amb el mateix JSON.

| Mapa | Motor | Edició mediana | Crides de dibuix | Fotogrames/s |
|---|---|---:|---:|---:|
| 33 × 33 | Clàssic | 14,6 ms | 135 | 4,45 |
| 33 × 33 | 2.0 | 3,8 ms | 18 | 4,87 |
| 65 × 65 | Clàssic | 135,4 ms | 52 | 1,18 |
| 65 × 65 | 2.0 | 27,4 ms | 8 | 1,36 |

El mapa petit té 84 cel·les de terra o platja. El gran parteix de Costa 80/20 amb 3.380 cel·les i 120 cases de dues plantes a la zona central. S’hi construeix on |x| i |z| són inferiors a 8, x no és múltiple de 3 i z no és múltiple de 4. Escala 26.

Es va alternar set vegades entre terra i empedrat a (0, 2). El cronòmetre engloba `editWorld` i `VillageScene.update`, sense persistència, interfície ni espera de GPU. Les crides són les de `renderer.info.render.calls`. Per mesurar el gir es van fer sis passos de 0,035 radians amb requestAnimationFrame i lectura síncrona d’un píxel després de cada fotograma. És una mostra curta amb renderització per CPU. No s’ha mesurat la velocitat en GPU física ni en dispositius mòbils reals.

Les matrius de les cel·les ordinàries es reutilitzen fora del veïnat modificat. Els ponts, els patis i els edificis grans invaliden la seva ocupació. Es conserva la malla de platja quan no canvia la costa. L’agrupació final d’instàncies, els volums de selecció, els conjunts singulars i els ramats encara tenen feina global. Un canvi de costa refà l’aspecte general.

## Cobertura

- 67 proves de Node amb la configuració inclosa. Les deu noves cobreixen desaments, registres buits simulats en memòria, accessos, negocis, pisos, veïns, pinzell, col·lisions i preservació de dissenys i mods en recuperar un format 65 sintètic.
- Les comprovacions de mods validen 32 formes, set edificis i un terreny personals amb vuit renderitzadors. El catàleg combinat inclou 39 tipus singulars, 11 arbres, 26 negocis i 10 terrenys agrícoles. Els fitxers personals es conserven byte a byte.
- Prova automatitzada en navegador amb dos camins del mateix servidor local. A la clàssica es va construir una casa i es va posar el volum al 74 %. Es va exportar i importar el fitxer, editar, desfer, refer, tornar a exportar i obrir, posar el volum nou al 17 % i reiniciar. El desament i la preferència originals es van comparar literalment.
- També es van provar el gir amb ratolí, l’exemple separat, un mercat invàlid, la cerca, l’estrella, la cancel·lació i el Desfés d’un traç de tres cel·les, el PNG i la protecció d’un desament amb un identificador de mod absent. La pantalla estreta era de 390 × 844 i la pinça es va simular amb esdeveniments tàctils de Chromium.
- Després de retirar la còpia temporal de la clàssica, es va provar el canvi de regió i la fotografia, l’editor amb un portal configurable i el context WebGL del Taller. No s’han fet crides als proveïdors opcionals d’IA ni s’ha activat Pages. Les proves no cobreixen manualment totes les combinacions de peces del catàleg.
