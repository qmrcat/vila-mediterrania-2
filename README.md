# Vila Mediterrània 2.0

Construcció lliure en 3D. La primera compilació pròpia és la **201**, amb format de vila **66**, dissenys **4** i API de mods **1**.

## Comença a jugar

1. Descomprimeix tot el ZIP en una carpeta nova. Mantén separada la versió clàssica.
2. A Windows, amb Node.js instal·lat, fes doble clic a **Inicia-Windows.bat**. El navegador s’obrirà a `http://127.0.0.1:3010/` o al següent port lliure. Deixa la consola oberta. Per acabar, prem Ctrl+C.
3. Amb VS Code, obre la carpeta que conté `index.html`. A la terminal integrada, executa `node server.mjs`. També pots obrir `index.html` amb Live Server. Obre sempre el joc per HTTP.
4. Necessites un navegador amb WebGL 2. El joc, els editors, Three.js i les 117 pistes són locals. Pots jugar sense Internet, comptes, claus, compilació ni `npm install`. La generació opcional amb IA del Taller requereix un proveïdor extern si decideixes utilitzar-la.

## Del turó a la platja

A **La meva vila → Explora el carrer del Mar** entres en mode Navega. Gira la vista i busca **El Forn** a la planta que toca la plaça. Baixa per l’empedrat fins a les taules del **Mar i Cel**. Tria Casa per afegir un pis, Esborra per buidar-ne un d’intermedi i Casa per omplir el buit. Canvia de costa sense moure cap cel·la.

**Torna a la meva vila** recupera la partida, l’historial i la vista. L’exemple conserva els canvis en un espai propi. **Restaura l’exemple inicial** admet Desfés. Si recarregues la pàgina s’obre la partida principal. Per començar sense edificis, tria **Comença una vila nova → Cala buida**.

- Un clic construeix. El botó dret esborra i arrossegar gira la càmera. Amb Maj i arrossegar desplaces la vista. Amb dos dits pots desplaçar-la i fer zoom. Navega permet inspeccionar sense editar.
- **Opcions → Cerca al catàleg** cerca per nom o categoria. L’estrella marca preferits. Els recents recorden les seleccions del catàleg i els selectors. Els dissenys disponibles corresponen a la col·lecció seleccionada.
- **Terreny** permet dibuixar amb Alt o activant el pinzell. Tria 1, 3 o 5 cel·les. El traç s’aplica en deixar anar. Esc o una pinça el cancel·len. Un sol Desfés recupera el terreny anterior.
- Amb el focus al mapa, mou-te amb les fletxes, tria la planta amb Re Pàg i Av Pàg i construeix amb Retorn. N activa Navega. Ctrl+Z desfà i Ctrl+Y refà. Prem ? per a l’ajuda.
- **La meva vila** inclou el mode fotografia, la qualitat gràfica i els dos editors. En fotografia usa les fletxes, + i − o els gestos. Desa el PNG i surt amb Esc.

## Viles, dissenys i mods

1. A la clàssica, tria **La meva vila → Desa una còpia (.json)**. A la nova, fes servir **Obre una vila…**. També pots importar [el carrer del Mar](docs/comparacio/carrer-del-mar.json) a qualsevol de les dues. Desa la partida anterior en JSON abans de substituir-la si vols conservar-la fora de l’historial de sessió.
2. A l’**Editor d’edificis**, exporta el disseny o tota la col·lecció. **Importa JSON…** n’afegeix còpies. Per compartir dissenys amb la instal·lació consulta [la biblioteca](biblioteca/README.md).
3. Si coincideixen protocol, servidor i port, pots copiar expressament la vila clàssica o les col·leccions antigues des del menú. Les col·leccions amb dades a la destinació es respecten. Les preferències i credencials es mantenen separades. El joc nou utilitza el prefix `vila-mediterrania-2:`. Si canvies de port, trasllada les dades amb JSON.
4. Al **Taller de mods**, obre o crea un mod, valida’l i exporta’l. Per integrar-lo al joc segueix [la guia](mods-personals/README.md) i el [manual del Taller](editor-mods/MANUAL.html). Conserva els identificadors i els registres del catàleg i dels renderitzadors. El JSON d’una vila no conté el codi dels mods. Si en falta un, recupera els fitxers i recarrega. El botó de recuperació permet desar el JSON original quan falla l’obertura de la partida principal.

## Versions i publicació futura

L’origen de només lectura és [qmrcat/vila-mediterrania, publicació 100](https://github.com/qmrcat/vila-mediterrania/commit/d878b3d92cc2b156d7cc146f4ffca6cf00775c2b). La instantània inicial no inclou l’executable antic ni la configuració de desplegament. Es mantenen les atribucions i les llicències de [Three.js](vendor/THREE-LICENSE.txt) i [CSG](vendor/csg.LICENSE.txt). El joc clàssic continua [al seu lloc habitual](https://qmrcat.github.io/vila-mediterrania/).

La branca independent és `main` de [qmrcat/vila-mediterrania-2](https://github.com/qmrcat/vila-mediterrania-2). El ZIP és una instal·lació sense carpeta Git. Per desenvolupar amb l’historial, clona només aquest repositori privat en una carpeta nova. Comprova amb `git remote -v` que només hi figura el nou.

Per executar totes les proves fes servir Node.js 22.15 o posterior de la sèrie 22, o 24 o posterior. Revisa [AGENTS.md](AGENTS.md) i [les proves i mesures](docs/PROVES-201.md).

```sh
node mods-personals/check.mjs
node check-mods.mjs
node --test tests/*.test.mjs
node eines/actualitza-versio.mjs --comprova
```

Per preparar la següent compilació, executa `node eines/actualitza-versio.mjs 202` i repeteix les proves. Si has canviat la música, regenera abans el manifest amb `node eines/genera-playlist.mjs`. Els tres mapes d’importació són automàtics. Cada versió consulta el seu propi `version.json`.

Pages està desactivat. Quan decideixis publicar, revisa els drets del contingut i la visibilitat del lloc, selecciona l’arrel de `main` al repositori nou i comprova les rutes `/vila-mediterrania-2/`, `/vila-mediterrania-2/editor.html` i `/vila-mediterrania-2/editor-mods/`. L’enllaç de descàrrega de GitHub requereix accés mentre el repositori sigui privat.
